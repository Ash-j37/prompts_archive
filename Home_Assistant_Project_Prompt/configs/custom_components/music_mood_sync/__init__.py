from __future__ import annotations

import asyncio
import colorsys
from collections import deque
import json
import logging
import os
from pathlib import Path
import random
import socket
import tempfile
import time
from typing import Any

from aiosendspin.client import SendspinClient
from aiosendspin.models.core import DeviceInfo
from aiosendspin.models.types import Roles
from aiosendspin.models.visualizer import (
    ClientHelloVisualizerSupport,
    VisualizerStatePayload,
)
from aiosendspin.noise.keys import Identity
from aiosendspin.noise.trust_store import InMemoryClientPairingStore

from homeassistant.const import EVENT_HOMEASSISTANT_STOP
from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.helpers.typing import ConfigType

_LOGGER = logging.getLogger(__name__)

DOMAIN = "music_mood_sync"

MODE_ENTITY = "input_boolean.living_room_music_mode"
STYLE_ENTITY = "input_select.living_room_music_style"
MIN_BRI_ENTITY = "input_number.living_room_music_min_brightness"
MAX_BRI_ENTITY = "input_number.living_room_music_max_brightness"
SENSOR_ENTITY = "sensor.living_room_music_palette"
PLAYER_ENTITY = "media_player.living_room_echo"

LEFT_BULBS = [
    "light.living_room_left_tree_light_low",
    "light.living_room_left_tree_light_mid",
    "light.living_room_left_tree_light_hi",
]
RIGHT_BULBS = [
    "light.right_tree_light_low",
    "light.right_tree_light_mid",
    "light.right_tree_light_hi",
]
TV_LIGHT = ["light.tv_lights"]
ALL_MANAGED = LEFT_BULBS + RIGHT_BULBS + TV_LIGHT

MA_SENDSPIN_URL = "ws://127.0.0.1:8927/sendspin"
GOVEE_UDP_PORT = 4003
BULB_IPS: dict[str, str] = {
    "light.living_room_left_tree_light_low": "192.168.1.15",
    "light.living_room_left_tree_light_hi": "192.168.1.16",
    "light.living_room_left_tree_light_mid": "192.168.1.17",
    "light.right_tree_light_hi": "192.168.1.18",
    "light.right_tree_light_mid": "192.168.1.19",
    "light.right_tree_light_low": "192.168.1.21",
}

DEFAULT_PALETTE: list[tuple[int, int, int]] = [
    (255, 118, 30),
    (255, 236, 30),
    (255, 30, 60),
    (30, 255, 248),
]

KEY_PATH = Path(__file__).parent / "sendspin_lights.key"
RECONNECT_BASE_S = 2.0
RECONNECT_MAX_S = 30.0
UDP_ERROR_LOG_INTERVAL_S = 30.0
AUDIO_STALE_S = 3.0


def _vivid(rgb: tuple[int, int, int]) -> tuple[int, int, int] | None:
    r, g, b = rgb[0] / 255.0, rgb[1] / 255.0, rgb[2] / 255.0
    h, s, _ = colorsys.rgb_to_hsv(r, g, b)
    if s < 0.25:
        return None
    nr, ng, nb = colorsys.hsv_to_rgb(h, max(0.88, s), 1.0)
    return (int(nr * 255), int(ng * 255), int(nb * 255))


def _rgb_to_hex(rgb: tuple[int, int, int]) -> str:
    return "#{:02x}{:02x}{:02x}".format(int(rgb[0]), int(rgb[1]), int(rgb[2]))


def _load_or_create_identity() -> Identity:
    """Load persistent Sendspin Ed25519 identity or create it atomically (mode 0600)."""
    if KEY_PATH.exists():
        raw = KEY_PATH.read_bytes()
        if len(raw) == 32:
            try:
                os.chmod(KEY_PATH, 0o600)
            except OSError:
                pass
            return Identity.from_private_bytes(raw)
        _LOGGER.warning(
            "Invalid Sendspin key length (%d bytes) at %s; regenerating",
            len(raw),
            KEY_PATH,
        )

    ident = Identity.generate()
    key_bytes = ident.private_bytes
    KEY_PATH.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_path = tempfile.mkstemp(prefix=".sendspin_key_", dir=str(KEY_PATH.parent))
    try:
        os.write(fd, key_bytes)
        os.close(fd)
        fd = -1
        os.chmod(tmp_path, 0o600)
        os.replace(tmp_path, KEY_PATH)
    except Exception:
        if fd >= 0:
            try:
                os.close(fd)
            except OSError:
                pass
        try:
            os.unlink(tmp_path)
        except OSError:
            pass
        raise
    return ident


def _create_udp_socket() -> socket.socket:
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    sock.setblocking(False)
    return sock


class MusicMoodEngine:
    """Hardened Sendspin visualizer@v1 audio-reactive Govee H6008 controller."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self._palette: list[tuple[int, int, int]] = list(DEFAULT_PALETTE)
        self._snapshot: dict[str, dict[str, Any]] = {}
        self._active = False
        self._stopping = False
        self._unsub = None
        self._stop_unsub = None
        self._runner_task: asyncio.Task[None] | None = None
        self._session_lock = asyncio.Lock()
        self._session_gen = 0
        self._client: SendspinClient | None = None
        self._identity: Identity | None = None
        self._sock: socket.socket | None = None
        self._connected = False
        self._reconnect_count = 0
        self._last_error = ""
        self._last_udp_err_ts = 0.0

        # Reactive visualizer state
        self._loud_hist: deque[float] = deque(maxlen=120)
        self._prev_loud = 0.0
        self._flash_env = 0.0
        self._beat_count = 0
        self._color_idx = 0
        self._last_color_idx_sent = -1
        self._last_beat_ts = 0.0
        self._last_send_ts = 0.0
        self._last_frame_ts = 0.0
        self._last_sensor_ts = 0.0
        self._track_label = ""

    def start(self) -> None:
        self._stopping = False
        self._sock = _create_udp_socket()
        self._publish_sensor("idle")
        self._unsub = async_track_state_change_event(
            self.hass,
            [MODE_ENTITY, STYLE_ENTITY, MIN_BRI_ENTITY, MAX_BRI_ENTITY, PLAYER_ENTITY],
            self._on_state_change,
        )
        self._stop_unsub = self.hass.bus.async_listen_once(
            EVENT_HOMEASSISTANT_STOP, self._on_hass_stop
        )
        self._runner_task = self.hass.async_create_background_task(
            self._maintain_sendspin(), "music_mood_sync_sendspin"
        )
        self._sync_active_state()

    @callback
    def _on_hass_stop(self, _event: Event) -> None:
        self.stop()

    def stop(self) -> None:
        if self._stopping:
            return
        self._stopping = True
        self._active = False
        self._session_gen += 1
        if self._unsub:
            self._unsub()
            self._unsub = None
        if self._stop_unsub:
            self._stop_unsub()
            self._stop_unsub = None
        if self._runner_task:
            self._runner_task.cancel()
            self._runner_task = None
        if self._sock:
            try:
                self._sock.close()
            except OSError:
                pass
            self._sock = None

    def _send_govee_udp(
        self,
        ip: str,
        rgb: tuple[int, int, int],
        bri: int,
        send_color: bool = False,
    ) -> None:
        sock = self._sock
        if sock is None:
            return
        bri_i = max(1, min(100, int(round(bri))))
        bri_payload = json.dumps(
            {"msg": {"cmd": "brightness", "data": {"value": bri_i}}}
        ).encode()
        try:
            sock.sendto(bri_payload, (ip, GOVEE_UDP_PORT))
            if send_color:
                r, g, b = int(rgb[0]), int(rgb[1]), int(rgb[2])
                color_payload = json.dumps(
                    {
                        "msg": {
                            "cmd": "colorwc",
                            "data": {
                                "color": {"r": r, "g": g, "b": b},
                                "colorTemInKelvin": 0,
                            },
                        }
                    }
                ).encode()
                sock.sendto(color_payload, (ip, GOVEE_UDP_PORT))
        except BlockingIOError:
            return
        except OSError as err:
            now = time.monotonic()
            if now - self._last_udp_err_ts >= UDP_ERROR_LOG_INTERVAL_S:
                self._last_udp_err_ts = now
                _LOGGER.debug("Govee UDP send failed for %s: %s", ip, err)

    def _reset_reactive_state(self) -> None:
        self._loud_hist.clear()
        self._prev_loud = 0.0
        self._flash_env = 0.0
        self._beat_count = 0
        self._color_idx = 0
        self._last_color_idx_sent = -1
        self._last_beat_ts = 0.0
        self._last_send_ts = 0.0

    def _get_mode_on(self) -> bool:
        st = self.hass.states.get(MODE_ENTITY)
        return bool(st and st.state == "on")

    def _get_style(self) -> str:
        st = self.hass.states.get(STYLE_ENTITY)
        return st.state if st and st.state in ("Chill", "Party") else "Party"

    def _get_bri_bounds(self) -> tuple[int, int]:
        min_st = self.hass.states.get(MIN_BRI_ENTITY)
        max_st = self.hass.states.get(MAX_BRI_ENTITY)
        try:
            min_pct = int(float(min_st.state)) if min_st else 25
        except (ValueError, TypeError):
            min_pct = 25
        try:
            max_pct = int(float(max_st.state)) if max_st else 100
        except (ValueError, TypeError):
            max_pct = 100
        min_pct = max(15, min(80, min_pct))
        max_pct = max(min_pct + 10, min(100, max_pct))
        return min_pct, max_pct

    def _is_light_online(self, entity_id: str) -> bool:
        st = self.hass.states.get(entity_id)
        if not st or st.state in ("unavailable", "unknown"):
            return False
        slug = entity_id.split(".", 1)[1]
        status_st = self.hass.states.get(f"sensor.{slug}_status")
        if status_st and status_st.state.lower() in ("offline", "unavailable", "unknown"):
            return False
        return True

    def _online_lights(self, candidates: list[str]) -> list[str]:
        return [eid for eid in candidates if self._is_light_online(eid)]

    def _publish_sensor(self, state: str) -> None:
        if self._stopping:
            return
        p_st = self.hass.states.get(PLAYER_ENTITY)
        title = p_st.attributes.get("media_title", "") if p_st else ""
        artist = p_st.attributes.get("media_artist", "") if p_st else ""
        self._track_label = f"{title} — {artist}".strip(" —")
        now = time.monotonic()
        receiving_audio = bool(
            self._connected
            and self._last_frame_ts > 0
            and (now - self._last_frame_ts) <= AUDIO_STALE_S
        )
        attrs: dict[str, Any] = {
            "friendly_name": "Living Room Music Palette",
            "colors": [_rgb_to_hex(c) for c in self._palette],
            "track": self._track_label,
            "style": self._get_style(),
            "min_brightness": self._get_bri_bounds()[0],
            "max_brightness": self._get_bri_bounds()[1],
            "source": "sendspin" if self._connected else "connecting",
            "sendspin_connected": self._connected,
            "receiving_audio": receiving_audio,
            "reconnect_count": self._reconnect_count,
        }
        if self._last_error:
            attrs["last_error"] = self._last_error
        self.hass.states.async_set(SENSOR_ENTITY, state, attrs)

    def _capture_snapshot(self) -> None:
        if self._snapshot:
            # Preserve the original pre-music state across rapid re-toggles.
            return
        snap: dict[str, dict[str, Any]] = {}
        for eid in ALL_MANAGED:
            st = self.hass.states.get(eid)
            if not st or st.state in ("unavailable", "unknown"):
                continue
            attrs = st.attributes
            entry: dict[str, Any] = {
                "state": st.state,
                "brightness": attrs.get("brightness"),
            }
            if eid not in TV_LIGHT:
                kelvin = attrs.get("color_temp_kelvin")
                rgb = attrs.get("rgb_color")
                entry["color_mode"] = attrs.get("color_mode")
                if kelvin and int(kelvin) > 0:
                    entry["color_temp_kelvin"] = int(kelvin)
                if rgb and len(rgb) == 3 and any(int(c) > 0 for c in rgb):
                    entry["rgb_color"] = [int(c) for c in rgb]
            snap[eid] = entry
        self._snapshot = snap

    async def _safe_service_call(
        self, domain: str, service: str, data: dict[str, Any]
    ) -> None:
        try:
            await self.hass.services.async_call(domain, service, data, blocking=False)
        except Exception as err:
            _LOGGER.warning("Service call %s.%s failed (%s): %s", domain, service, data, err)

    async def _restore_snapshot(self) -> None:
        snap = self._snapshot
        self._snapshot = {}
        if not snap:
            return
        tasks = []
        for eid, data in snap.items():
            if not self._is_light_online(eid):
                continue
            if data.get("state") == "off":
                tasks.append(
                    self._safe_service_call("light", "turn_off", {"entity_id": eid})
                )
            else:
                payload: dict[str, Any] = {"entity_id": eid}
                bri = data.get("brightness")
                if bri is not None and int(bri) > 0:
                    payload["brightness"] = int(bri)
                if eid not in TV_LIGHT:
                    kelvin = data.get("color_temp_kelvin")
                    rgb = data.get("rgb_color")
                    if data.get("color_mode") == "color_temp" and kelvin and int(kelvin) > 0:
                        payload["color_temp_kelvin"] = int(kelvin)
                    elif rgb and len(rgb) == 3 and any(int(c) > 0 for c in rgb):
                        payload["rgb_color"] = [int(c) for c in rgb]
                tasks.append(self._safe_service_call("light", "turn_on", payload))
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)

    @callback
    def _on_state_change(self, event: Event) -> None:
        if self._stopping:
            return
        eid = event.data.get("entity_id")
        if eid == MODE_ENTITY:
            self._sync_active_state()
        elif self._active:
            self._publish_sensor("active")

    def _sync_active_state(self) -> None:
        should_be_active = self._get_mode_on()
        if should_be_active and not self._active:
            self._active = True
            self._session_gen += 1
            gen = self._session_gen
            self._reset_reactive_state()
            self.hass.async_create_task(self._activate_session(gen))
        elif not should_be_active and self._active:
            self._active = False
            self._session_gen += 1
            gen = self._session_gen
            self.hass.async_create_task(self._deactivate_session(gen))

    async def _activate_session(self, gen: int) -> None:
        async with self._session_lock:
            if gen != self._session_gen or not self._active or self._stopping:
                return
            self._capture_snapshot()
            # Turn OFF TV lights while music mode is active
            tv_online = self._online_lights(TV_LIGHT)
            if tv_online:
                await self._safe_service_call(
                    "light", "turn_off", {"entity_id": tv_online}
                )
            if gen != self._session_gen or not self._active or self._stopping:
                return
            # Ensure LAN tree bulbs are powered ON before rapid UDP streaming
            lan_online = self._online_lights(LEFT_BULBS + RIGHT_BULBS)
            if lan_online:
                await self._safe_service_call(
                    "light", "turn_on", {"entity_id": lan_online}
                )
            self._publish_sensor("active")

    async def _deactivate_session(self, gen: int) -> None:
        async with self._session_lock:
            if gen != self._session_gen or self._active or self._stopping:
                return
            await self._restore_snapshot()
            self._publish_sensor("idle")

    def _on_color(self, payload: Any) -> None:
        if self._stopping:
            return
        try:
            c = getattr(payload, "color", None)
            if not c:
                return
            anchor = None
            for field in (
                "accent",
                "on_dark",
                "primary",
                "background_dark",
                "background_light",
            ):
                val = getattr(c, field, None)
                if val and len(val) == 3:
                    v = _vivid(val)
                    if v:
                        anchor = v
                        break
            if anchor:
                h0, s0, _ = colorsys.rgb_to_hsv(*(x / 255.0 for x in anchor))
                sat = max(0.82, min(0.96, s0))
                offsets = (0.0, 0.088, -0.088, 0.43)
                self._palette = [
                    tuple(
                        int(ch * 255)
                        for ch in colorsys.hsv_to_rgb((h0 + off) % 1.0, sat, 1.0)
                    )
                    for off in offsets
                ]
                self._last_color_idx_sent = -1
                if self._active:
                    self._publish_sensor("active")
        except Exception as err:
            _LOGGER.debug("Ignoring malformed Sendspin color payload: %s", err)

    def _on_vis(self, frames: list[Any]) -> None:
        if self._stopping or not frames:
            return
        now = time.monotonic()
        self._last_frame_ts = now
        if not self._active or not self._sock:
            return
        try:
            style = self._get_style()
            min_pct, max_pct = self._get_bri_bounds()

            is_downbeat = False
            max_peak = 0
            saw_loud = False
            cur_loud = self._prev_loud
            cur_freq = 0
            cur_famp = 0

            for f in frames:
                loud = getattr(f, "loudness", None)
                if loud is not None:
                    cur_loud = float(loud)
                    saw_loud = True
                    self._loud_hist.append(cur_loud)
                ps = getattr(f, "peak_strength", None)
                if ps is not None and ps > max_peak:
                    max_peak = ps
                if getattr(f, "is_downbeat", False):
                    is_downbeat = True
                ff = getattr(f, "f_peak_freq", None)
                fa = getattr(f, "f_peak_amp", None)
                if ff is not None:
                    cur_freq = ff
                if fa is not None:
                    cur_famp = fa

            avg_loud = (
                (sum(self._loud_hist) / len(self._loud_hist))
                if self._loud_hist
                else 30000.0
            )
            lo_loud = (
                min(self._loud_hist)
                if len(self._loud_hist) >= 10
                else max(0.0, avg_loud - 8000.0)
            )
            hi_loud = (
                max(self._loud_hist)
                if len(self._loud_hist) >= 10
                else (avg_loud + 8000.0)
            )
            dyn_span = max(3500.0, hi_loud - lo_loud)
            rel_loud = max(0.0, min(1.0, (cur_loud - lo_loud) / dyn_span))
            loud_jump = (cur_loud - self._prev_loud) if saw_loud else 0.0
            if saw_loud:
                self._prev_loud = cur_loud

            flux_hit = loud_jump > max(1800.0, dyn_span * 0.16)
            bass_hit = cur_freq > 0 and cur_freq <= 240 and cur_famp > 20000
            peak_hit = max_peak >= 12

            cooldown = 0.35 if style == "Chill" else 0.18
            trigger = False
            if is_downbeat:
                trigger = True
            elif (now - self._last_beat_ts >= cooldown) and (
                peak_hit or flux_hit or bass_hit
            ):
                trigger = True

            if trigger:
                self._last_beat_ts = now
                self._beat_count += 1
                self._flash_env = 1.0
                if is_downbeat:
                    self._color_idx = (self._color_idx + 1) % 3
                elif style == "Party" and max_peak >= 30 and rel_loud >= 0.80:
                    self._color_idx = 3
                elif cur_freq > 1200:
                    self._color_idx = 2
                elif cur_freq > 240:
                    self._color_idx = 1
                elif self._beat_count % 8 == 0:
                    self._color_idx = (self._color_idx + 1) % 3
            else:
                self._flash_env *= 0.82 if style == "Chill" else 0.36

            throttle = 0.12 if style == "Chill" else 0.055
            if now - self._last_send_ts >= throttle or trigger:
                self._last_send_ts = now
                if style == "Chill":
                    energy = max(
                        0.0, min(1.0, 0.55 * self._flash_env + 0.45 * rel_loud)
                    )
                    left_bri = min_pct + (max_pct - min_pct) * energy
                    right_bri = min_pct + (max_pct - min_pct) * max(
                        0.0, min(1.0, energy * 0.85)
                    )
                else:
                    energy = max(0.0, min(1.0, self._flash_env))
                    punch_bri = min_pct + (max_pct - min_pct) * energy
                    if self._beat_count % 2 == 0:
                        left_bri, right_bri = punch_bri, min_pct
                    else:
                        left_bri, right_bri = min_pct, punch_bri

                c_left = self._palette[self._color_idx % len(self._palette)]
                c_right = (
                    self._palette[0]
                    if self._color_idx == 3
                    else self._palette[(self._color_idx + 1) % 3]
                )
                need_color = self._color_idx != self._last_color_idx_sent
                self._last_color_idx_sent = self._color_idx

                for eid in self._online_lights(LEFT_BULBS):
                    ip = BULB_IPS.get(eid)
                    if ip:
                        self._send_govee_udp(ip, c_left, left_bri, send_color=need_color)
                for eid in self._online_lights(RIGHT_BULBS):
                    ip = BULB_IPS.get(eid)
                    if ip:
                        self._send_govee_udp(
                            ip, c_right, right_bri, send_color=need_color
                        )

            if now - self._last_sensor_ts >= 5.0:
                self._last_sensor_ts = now
                self._publish_sensor("active")
        except Exception as err:
            _LOGGER.debug("Ignoring malformed Sendspin visualizer frame: %s", err)

    async def _close_client(self, client: SendspinClient | None) -> None:
        if client is None:
            return
        try:
            await asyncio.wait_for(client.disconnect(), timeout=3.0)
        except Exception:
            pass

    async def _maintain_sendspin(self) -> None:
        backoff = RECONNECT_BASE_S
        while not self._stopping:
            client: SendspinClient | None = None
            try:
                if self._identity is None:
                    self._identity = await self.hass.async_add_executor_job(
                        _load_or_create_identity
                    )
                if self._sock is None:
                    self._sock = _create_udp_socket()

                store = InMemoryClientPairingStore()
                client = SendspinClient(
                    identity=self._identity,
                    client_name="Living Room Lights",
                    device_info=DeviceInfo(
                        product_name="Govee H6008 Sync", manufacturer="Home Assistant"
                    ),
                    roles=[Roles.VISUALIZER, Roles.COLOR],
                    pairing_store=store,
                    visualizer_support=ClientHelloVisualizerSupport(
                        buffer_capacity=262144
                    ),
                    visualizer_state=VisualizerStatePayload(
                        types=["loudness", "beat", "peak", "f_peak"],
                        rate_max=30,
                    ),
                )
                await client.set_unpaired_access(enabled=True)
                client.add_visualizer_listener(self._on_vis)
                client.add_color_listener(self._on_color)
                disconnected = asyncio.Event()
                client.add_disconnect_listener(disconnected.set)

                self._client = client
                await client.connect(MA_SENDSPIN_URL)
                self._connected = True
                self._last_error = ""
                backoff = RECONNECT_BASE_S
                _LOGGER.info("Connected to Music Assistant Sendspin at %s", MA_SENDSPIN_URL)
                self._publish_sensor("active" if self._active else "idle")
                await disconnected.wait()
                if not self._stopping:
                    self._reconnect_count += 1
                    self._last_error = "disconnected"
            except asyncio.CancelledError:
                await self._close_client(client)
                raise
            except Exception as err:
                self._reconnect_count += 1
                self._last_error = str(err)[:160]
                _LOGGER.warning(
                    "Sendspin visualizer reconnect in %.1fs: %s", backoff, err
                )
            finally:
                was_connected = self._connected
                self._connected = False
                self._client = None
                await self._close_client(client)
                if was_connected and not self._stopping:
                    self._publish_sensor("active" if self._active else "idle")

            if self._stopping:
                break
            jitter = random.uniform(0.0, 0.75)
            await asyncio.sleep(backoff + jitter)
            backoff = min(RECONNECT_MAX_S, backoff * 2.0)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    engine = MusicMoodEngine(hass)
    engine.start()
    hass.data[DOMAIN] = engine
    return True

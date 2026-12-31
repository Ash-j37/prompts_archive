# Living Room Photo-Frame Lounge Specification (`v2.9.8`)

- **Dashboard URL:** `/photo-frame-lounge/lounge` (`configs/lovelace.photo_frame_lounge.json`)
- **Custom Card:** `/config/www/photo-frame-lounge-card.js` (`configs/photo-frame-lounge-card.js`, tag `photo-frame-lounge-card`, `CARD_VERSION = "2.9.8"`)
- **Resource URL:** `/local/photo-frame-lounge-card.js?v=2.9.8`
- **Target Device:** Rooted **Echo Show 8** (`Living Room Echo`, `1280x800`)
- **Existing Dashboard Left Untouched:** `/echo-show-8`

## Card Configuration (`configs/lovelace.photo_frame_lounge.json`)

```json
{
  "type": "custom:photo-frame-lounge-card",
  "room_name": "Living Room",
  "camera_entity": "camera.album_slideshow_living_room_photos",
  "weather_entity": "weather.home",
  "sun_entity": "sun.sun",
  "media_entity": "media_player.living_room_echo",
  "lights_entity": "light.living_room_all_lights",
  "fairy_entity": "switch.living_room_dining_room_lights",
  "night_entity": "switch.living_room_echo_screensaver_active",
  "timer_entity": "timer.10_min_timer",
  "transition": "fade",
  "duration": 800
}
```

## Architecture

- Layers `custom:album-slideshow-card` (powered by the `album_slideshow` custom integration with blur-fill backdrop) directly behind a Material 3 Photo-Frame Lounge overlay UI and bottom dock.
- **`v2.9.7` auto-remount retry:** `_updateSlideshowHass()` and `connectedCallback()` automatically call `_mountSlideshow()` whenever `_bgCard` is missing or detached while connected, and `_mountSlideshow()` retries via `customElements.whenDefined("album-slideshow-card")` plus a bounded 2 s timer (up to 15 attempts / 30 s) so background photos recover automatically after Home Assistant restarts without a manual reload.
- Uses `configs/photo_frame_bg.py` as an optional standalone utility that pulls a Google Photos shared album URL, renders a `1280x800` blurred-fill JPEG with subtle corner scrims, tracks shuffle state in JSON, and can optionally call Kiosk Satellite's `/api/commands/loadDashboard` endpoint using a Bearer token read from `--token-file` (never hardcoded).

## Update-Proof Paired-Photo Blur-Fill Patch (`album_slideshow_pair_patch`)

By default, `album_slideshow/image_processing.py` renders each photo of a pair centered inside its own half-canvas via `_blur_fill()`, which places blur gutters on both sides of the center seam (for example, creating a ~342 px gap between two narrow portrait photos on a `1280x800` frame).

Editing `image_processing.py` directly gets wiped whenever `album_slideshow` updates (as seen on the update to `1.20.1`). Instead, this setup uses a tiny standalone companion integration that lives **outside** `album_slideshow/`:
- **Files:** `configs/custom_components/album_slideshow_pair_patch/__init__.py` and `manifest.json` → deploy to `/config/custom_components/album_slideshow_pair_patch/`.
- **Enable in `configuration.yaml`:** add `album_slideshow_pair_patch:` (uses `"after_dependencies": ["album_slideshow"]`).
- **Behavior:** At Home Assistant startup, `apply_patch()` monkey-patches `custom_components.album_slideshow.image_processing.pair_images` in memory (which `camera.py` accesses via `from . import image_processing as ip`). When `fill_mode == "blur"`:
  - Horizontal (`not portrait_canvas`): aligns the left photo flush right (`align_x="right"`) and the right photo flush left (`align_x="left"`), vertically centered.
  - Vertical (`portrait_canvas`): aligns the top photo flush bottom (`align_y="bottom"`) and the bottom photo flush top (`align_y="top"`), horizontally centered.
- **Safety:** Non-blur fill modes and single-photo slides are untouched. If a future `album_slideshow` release removes an expected helper symbol, it logs a warning and leaves the original `pair_images` untouched rather than failing startup.

## Plant Care Reminders (`plant_care` + `v2.9.7`)

Replaces the **Calendar** dock switch with a **Plants** button backed by the standalone integration `/config/custom_components/plant_care/` (enabled via `plant_care:` in `configuration.yaml`, persisted in `/config/plant_care.json`).

- **Entity:** `sensor.plant_care_summary` (state = due/overdue plant count; attributes include `defaults`, `clock_text`, `edge_flash_mode`, `alert_active`, and sorted `plants`).
- **Global safe-minimum defaults:** `7` days water / `14` days feed; per-plant custom intervals always override global defaults.
- **Starter plants seeded:** `Monstera`, `Jade Plant`, `Peace Lily`, `Snake Plant`, `Spider Plant`, `White Bird of Paradise`, `ZZ Plant`, `Mini Cactus Plant`.
- **Notifications (visual only, no audio):**
  - Persistent **screen-edge flash** (`#plant-edge-flash`: amber pulse for `due_today`, coral/red pulse for `overdue`) that stays active until cleared or all due actions are marked done.
  - Clickable **text line under the clock** (`#plant-clock-note`, e.g. `Water: Monstera, Peace Lily · Feed: Jade Plant`).
  - **Dock badge & glow** on `#btn-plants`.
- **Modal UI:** **Care List** tab (sorted overdue -> due today -> upcoming, one-tap `Water` / `Feed`, bulk `Water all due` / `Feed all due`, `Clear Edge Flash`, edit button) and **Add / Settings** tab (add/edit/delete plants and update global `7d` / `14d` defaults).
- **Services:** `plant_care.mark_watered`, `plant_care.mark_fed`, `plant_care.upsert_plant`, `plant_care.delete_plant`, `plant_care.set_defaults`, `plant_care.clear_alert`.

## Related Scripts & Automations

- `script.pomodoro_cycle` — multi-round Focus + Break timer on `timer_list.living_room_echo_timers` with `assist_satellite.announce`.
- `script.play_spotify_async` & `script.play_spotify_query_async` — non-blocking Music Assistant Spotify playback on `media_player.living_room_echo`.
- `automation.living_room_echo_theme_by_sun` — switches theme by sun state.
- Voice timers, pause/resume, cancel, return-to-dashboard-after-last-timer, stop-everything, and exact/relative volume automations (all included in `configs/automations.yaml`).


## Lights Modal (v2.9.8)

- Dock `#btn-lights` opens a modal controlling the Living Room Govee lights (via `core_mosquitto` + `a94bc99a_govee2mqtt_revived`).
- Groups with individual power toggles: **All Lights** (`light.living_room_all_lights`), **Left** (`light.living_room_left`), **Right** (`light.living_room_right`), **TV** (`light.tv_lights`).
- Split dispatch & serialized cloud queue (`_dispatchLights` / `_enqueueTvCommand`): the 6 LAN H6008 bulbs update immediately while `light.tv_lights` (cloud-only H6160) runs through a single-slot "last command wins" queue spaced `3.5s` apart across power toggles, sliders, Default, White, and scenes.
- Top sliders: **Brightness** (`1-100%`) and **Warmth** (`2000K-9000K`) with debounced `light.turn_on` calls.
- **Music Mode** bar backed by `custom_components/music_mood_sync` (`2.1.1`, `aiosendspin==12.1.1`) and `packages/living_room_lights_music.yaml`:
  - Helpers: `input_boolean.living_room_music_mode`, `input_select.living_room_music_style` (`Chill` / `Party`), `input_number.living_room_music_min_brightness` (`15-80%`, default `35%`), `input_number.living_room_music_max_brightness` (`40-100%`, default `90%`), `sensor.living_room_music_palette` (`source`, `sendspin_connected`, `receiving_audio`, `reconnect_count`).
  - Connects as a native Sendspin `visualizer@v1` + `color@v1` client (`Living Room Lights`, `Govee H6008 Sync` / `Home Assistant`) to Music Assistant at `ws://127.0.0.1:8927/sendspin` using a persistent Ed25519 identity key (`custom_components/music_mood_sync/sendspin_lights.key`, mode `0600`, auto-generated atomically if absent; omitted from replication repo).
  - Hardened lifecycle: executor-offloaded key I/O, `EVENT_HOMEASSISTANT_STOP` graceful disconnect, serialized activation/deactivation with generation guard and preserved pre-music snapshot (never records/restores bogus `0,0,0` RGB or `0K` kelvin, and restores `light.tv_lights` power/brightness only), non-blocking UDP with rate-limited error logging, malformed-frame isolation, and jittered exponential reconnect backoff (`2s`–`30s`).
  - Drives the 6 Left/Right Govee H6008 tree bulbs (`192.168.1.15-.21`) directly over LAN UDP port `4003` with brightness-first packets, adaptive rolling loudness normalization, beat-triggered brightness punch (`Chill`/`Party`, with `Party` alternating left/right on every beat), and harmonious album-art mood palettes (`[anchor, +32°, -32°, +155°]`). Turns `light.tv_lights` off while active and restores the pre-music snapshot when stopped.
- **Editable Scenes Hotlist** stored in `localStorage` (`pfl_scene_hotlist`) with an icon-only edit pencil toggling delete badges (`×`) and a searchable picker across all 63 Govee H6008 scenes (83 for TV).

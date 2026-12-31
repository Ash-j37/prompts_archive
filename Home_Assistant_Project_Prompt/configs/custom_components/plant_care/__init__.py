"""Standalone Plant Care Reminders integration for Home Assistant.

Stores global safe-minimum intervals (default: 7 days water, 14 days feed)
and per-plant overrides in /config/plant_care.json. Exposes:
  - sensor.plant_care_summary
  - plant_care.mark_watered
  - plant_care.mark_fed
  - plant_care.upsert_plant
  - plant_care.delete_plant
  - plant_care.set_defaults
  - plant_care.clear_alert
"""

from __future__ import annotations

import datetime as dt
import json
import logging
from pathlib import Path
import re
from typing import Any

from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.util import dt as dt_util

DOMAIN = "plant_care"
ENTITY_ID = "sensor.plant_care_summary"
STORAGE_FILENAME = "plant_care.json"
REFRESH_INTERVAL = dt.timedelta(minutes=15)

_LOGGER = logging.getLogger(__name__)

STARTER_PLANTS = [
    "Monstera",
    "Jade Plant",
    "Peace Lily",
    "Snake Plant",
    "Spider Plant",
    "White Bird of Paradise",
    "ZZ Plant",
    "Mini Cactus Plant",
]


def _slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "_", text.strip().lower()).strip("_")
    return slug or "plant"


def _parse_date(val: Any, fallback: dt.date) -> dt.date:
    if isinstance(val, str):
        try:
            return dt.date.fromisoformat(val[:10])
        except ValueError:
            pass
    return fallback


def _coerce_optional_int(val: Any, min_val: int, max_val: int) -> int | None:
    if val is None or val == "" or str(val).lower() == "none":
        return None
    try:
        parsed = int(round(float(val)))
    except (TypeError, ValueError):
        return None
    return max(min_val, min(max_val, parsed))


def _default_payload(today: dt.date) -> dict[str, Any]:
    iso = today.isoformat()
    return {
        "defaults": {
            "water_days": 7,
            "feed_days": 14,
        },
        "alert_cleared_date": None,
        "plants": [
            {
                "id": _slugify(name),
                "name": name,
                "location": "",
                "notes": "",
                "water_interval_days": None,
                "feed_interval_days": None,
                "last_watered": iso,
                "last_fed": iso,
            }
            for name in STARTER_PLANTS
        ],
    }


def _load_data(path: Path, today: dt.date) -> dict[str, Any]:
    if not path.exists():
        data = _default_payload(today)
        _save_data(path, data)
        return data
    try:
        raw = json.loads(path.read_text(encoding="utf-8"))
        if not isinstance(raw, dict):
            raise ValueError("Root must be a JSON object")
    except Exception as err:
        _LOGGER.warning("Failed to read %s (%s); recreating defaults", path, err)
        data = _default_payload(today)
        _save_data(path, data)
        return data

    defaults = raw.setdefault("defaults", {})
    defaults["water_days"] = _coerce_optional_int(defaults.get("water_days"), 1, 180) or 7
    defaults["feed_days"] = _coerce_optional_int(defaults.get("feed_days"), 1, 365) or 14
    raw.setdefault("alert_cleared_date", None)
    if not isinstance(raw.get("plants"), list):
        raw["plants"] = []
    return raw


def _save_data(path: Path, data: dict[str, Any]) -> None:
    tmp = path.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    tmp.replace(path)


def _status_for_due(due_in: int) -> str:
    if due_in < 0:
        return "overdue"
    if due_in == 0:
        return "due_today"
    return "ok"


def _compute_plant_view(plant: dict[str, Any], defaults: dict[str, int], today: dt.date) -> dict[str, Any]:
    water_custom = _coerce_optional_int(plant.get("water_interval_days"), 1, 180)
    feed_custom = _coerce_optional_int(plant.get("feed_interval_days"), 1, 365)
    water_eff = water_custom if water_custom is not None else defaults["water_days"]
    feed_eff = feed_custom if feed_custom is not None else defaults["feed_days"]

    last_watered = _parse_date(plant.get("last_watered"), today)
    last_fed = _parse_date(plant.get("last_fed"), today)

    water_due_in = water_eff - (today - last_watered).days
    feed_due_in = feed_eff - (today - last_fed).days
    water_status = _status_for_due(water_due_in)
    feed_status = _status_for_due(feed_due_in)

    needs_water = water_due_in <= 0
    needs_feed = feed_due_in <= 0
    if water_status == "overdue" or feed_status == "overdue":
        overall = "overdue"
    elif water_status == "due_today" or feed_status == "due_today":
        overall = "due_today"
    else:
        overall = "ok"

    return {
        "id": plant["id"],
        "name": plant["name"],
        "location": plant.get("location", ""),
        "notes": plant.get("notes", ""),
        "water_interval_days": water_custom,
        "feed_interval_days": feed_custom,
        "effective_water_days": water_eff,
        "effective_feed_days": feed_eff,
        "last_watered": last_watered.isoformat(),
        "last_fed": last_fed.isoformat(),
        "water_due_in_days": water_due_in,
        "feed_due_in_days": feed_due_in,
        "water_status": water_status,
        "feed_status": feed_status,
        "needs_water": needs_water,
        "needs_feed": needs_feed,
        "status": overall,
        "next_due_in_days": min(water_due_in, feed_due_in),
    }


def _short_list(names: list[str], limit: int = 3) -> str:
    if len(names) <= limit:
        return ", ".join(names)
    return f"{', '.join(names[:limit])} +{len(names) - limit}"


def _build_state_and_attrs(data: dict[str, Any], today: dt.date) -> tuple[int, dict[str, Any]]:
    defaults = data["defaults"]
    computed = [_compute_plant_view(p, defaults, today) for p in data["plants"]]
    rank = {"overdue": 0, "due_today": 1, "ok": 2}
    computed.sort(key=lambda p: (rank[p["status"]], p["next_due_in_days"], p["name"].lower()))

    overdue_plants = [p for p in computed if p["status"] == "overdue"]
    due_today_plants = [p for p in computed if p["status"] == "due_today"]
    due_plants = [p for p in computed if p["status"] != "ok"]
    water_due = [p["name"] for p in computed if p["needs_water"]]
    feed_due = [p["name"] for p in computed if p["needs_feed"]]
    due_action_count = len(water_due) + len(feed_due)

    parts: list[str] = []
    if water_due:
        parts.append(f"Water: {_short_list(water_due)}")
    if feed_due:
        parts.append(f"Feed: {_short_list(feed_due)}")
    clock_text = " · ".join(parts)

    cleared_today = data.get("alert_cleared_date") == today.isoformat()
    if not due_plants:
        edge_flash_mode = "none"
        alert_active = False
    elif cleared_today:
        edge_flash_mode = "none"
        alert_active = False
    elif overdue_plants:
        edge_flash_mode = "overdue"
        alert_active = True
    else:
        edge_flash_mode = "due_today"
        alert_active = True

    attrs = {
        "friendly_name": "Plant Care Summary",
        "icon": "mdi:sprout",
        "unit_of_measurement": "plants",
        "defaults": {
            "water_days": defaults["water_days"],
            "feed_days": defaults["feed_days"],
        },
        "total_plants": len(computed),
        "due_plant_count": len(due_plants),
        "due_action_count": due_action_count,
        "overdue_count": len(overdue_plants),
        "due_today_count": len(due_today_plants),
        "water_due_count": len(water_due),
        "feed_due_count": len(feed_due),
        "alert_active": alert_active,
        "alert_cleared_today": cleared_today,
        "edge_flash_mode": edge_flash_mode,
        "clock_text": clock_text,
        "plants": computed,
        "updated_date": today.isoformat(),
    }
    return len(due_plants), attrs


async def async_setup(hass: HomeAssistant, config: dict[str, Any]) -> bool:
    """Set up the Plant Care integration."""
    path = Path(hass.config.path(STORAGE_FILENAME))
    today = dt_util.now().date()
    data = await hass.async_add_executor_job(_load_data, path, today)

    def _publish(current_today: dt.date | None = None) -> None:
        now_date = current_today or dt_util.now().date()
        state, attrs = _build_state_and_attrs(data, now_date)
        hass.states.async_set(ENTITY_ID, state, attrs)

    async def _persist_and_publish() -> None:
        today_now = dt_util.now().date()
        # Reset cleared flag automatically once everything due is handled
        _, preview_attrs = _build_state_and_attrs(data, today_now)
        if preview_attrs["due_plant_count"] == 0 and data.get("alert_cleared_date"):
            data["alert_cleared_date"] = None
        await hass.async_add_executor_job(_save_data, path, data)
        _publish(today_now)

    async def handle_mark_watered(call: ServiceCall) -> None:
        today_now = dt_util.now().date()
        iso = today_now.isoformat()
        pid = call.data.get("plant_id")
        if not pid or pid == "all_due":
            defaults = data["defaults"]
            for plant in data["plants"]:
                if _compute_plant_view(plant, defaults, today_now)["needs_water"]:
                    plant["last_watered"] = iso
        else:
            for plant in data["plants"]:
                if plant["id"] == pid:
                    plant["last_watered"] = iso
                    break
        await _persist_and_publish()

    async def handle_mark_fed(call: ServiceCall) -> None:
        today_now = dt_util.now().date()
        iso = today_now.isoformat()
        pid = call.data.get("plant_id")
        if not pid or pid == "all_due":
            defaults = data["defaults"]
            for plant in data["plants"]:
                if _compute_plant_view(plant, defaults, today_now)["needs_feed"]:
                    plant["last_fed"] = iso
        else:
            for plant in data["plants"]:
                if plant["id"] == pid:
                    plant["last_fed"] = iso
                    break
        await _persist_and_publish()

    async def handle_upsert_plant(call: ServiceCall) -> None:
        today_now = dt_util.now().date()
        iso = today_now.isoformat()
        name = str(call.data.get("name", "")).strip()
        if not name:
            return
        req_id = str(call.data.get("id", "")).strip() or None
        water_custom = _coerce_optional_int(call.data.get("water_interval_days"), 1, 180)
        feed_custom = _coerce_optional_int(call.data.get("feed_interval_days"), 1, 365)
        location = str(call.data.get("location", "")).strip()
        notes = str(call.data.get("notes", "")).strip()

        existing = None
        if req_id:
            for plant in data["plants"]:
                if plant["id"] == req_id:
                    existing = plant
                    break

        if existing is not None:
            existing["name"] = name
            existing["location"] = location
            existing["notes"] = notes
            if "water_interval_days" in call.data:
                existing["water_interval_days"] = water_custom
            if "feed_interval_days" in call.data:
                existing["feed_interval_days"] = feed_custom
            if call.data.get("last_watered"):
                existing["last_watered"] = _parse_date(call.data.get("last_watered"), today_now).isoformat()
            if call.data.get("last_fed"):
                existing["last_fed"] = _parse_date(call.data.get("last_fed"), today_now).isoformat()
        else:
            base_id = _slugify(req_id or name)
            existing_ids = {p["id"] for p in data["plants"]}
            new_id = base_id
            suffix = 2
            while new_id in existing_ids:
                new_id = f"{base_id}_{suffix}"
                suffix += 1
            data["plants"].append(
                {
                    "id": new_id,
                    "name": name,
                    "location": location,
                    "notes": notes,
                    "water_interval_days": water_custom,
                    "feed_interval_days": feed_custom,
                    "last_watered": _parse_date(call.data.get("last_watered"), today_now).isoformat(),
                    "last_fed": _parse_date(call.data.get("last_fed"), today_now).isoformat(),
                }
            )
        await _persist_and_publish()

    async def handle_delete_plant(call: ServiceCall) -> None:
        pid = str(call.data.get("plant_id", "")).strip()
        if not pid:
            return
        data["plants"] = [p for p in data["plants"] if p["id"] != pid]
        await _persist_and_publish()

    async def handle_set_defaults(call: ServiceCall) -> None:
        water_days = _coerce_optional_int(call.data.get("water_days"), 1, 180)
        feed_days = _coerce_optional_int(call.data.get("feed_days"), 1, 365)
        if water_days is not None:
            data["defaults"]["water_days"] = water_days
        if feed_days is not None:
            data["defaults"]["feed_days"] = feed_days
        await _persist_and_publish()

    async def handle_clear_alert(call: ServiceCall) -> None:
        data["alert_cleared_date"] = dt_util.now().date().isoformat()
        await _persist_and_publish()

    hass.services.async_register(DOMAIN, "mark_watered", handle_mark_watered)
    hass.services.async_register(DOMAIN, "mark_fed", handle_mark_fed)
    hass.services.async_register(DOMAIN, "upsert_plant", handle_upsert_plant)
    hass.services.async_register(DOMAIN, "delete_plant", handle_delete_plant)
    hass.services.async_register(DOMAIN, "set_defaults", handle_set_defaults)
    hass.services.async_register(DOMAIN, "clear_alert", handle_clear_alert)

    _publish(today)

    async def _periodic_refresh(_now: dt.datetime) -> None:
        _publish()

    async_track_time_interval(hass, _periodic_refresh, REFRESH_INTERVAL)
    return True

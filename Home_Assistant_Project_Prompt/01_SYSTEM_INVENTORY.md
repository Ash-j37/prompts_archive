# System Inventory (Extracted Live Dec 27, 2026)

All versions, devices, dashboards, and entity IDs below were read directly from the Raspberry Pi Home Assistant instance (`192.168.1.27`, port `80`). No tokens, passwords, or secrets are included.

## Host & Core Stack

| Component | Value |
|---|---|
| Host hardware | Raspberry Pi 4 (`raspberrypi4-64`, `aarch64`) |
| OS / Kernel | Home Assistant OS `18.5` (`6.18.59-haos-raspi`) |
| Home Assistant Core | `2026.12.3` |
| Supervisor | `2026.12.4` |
| HTTP endpoint | `http://192.168.1.27` (port `80`, SSL `false`) |
| SSH access | Terminal & SSH add-on (`root@192.168.1.27`, key auth — never commit private key) |

## Installed Add-ons

| Add-on | Slug | Version | State |
|---|---|---|---|
| Matter Server | `core_matter_server` | `9.4.0` | started |
| Piper (TTS) | `core_piper` | `2.5.7` | started |
| Whisper (STT) | `core_whisper` | `3.10.0` | started |
| Music Assistant | `d5369777_music_assistant` | `2.11.2` | started |
| Terminal & SSH | `core_ssh` | `10.6.0` | started |
| Samba share | `core_samba` | `12.11.0` | stopped |

## Custom Integrations (`/config/custom_components/`)

- `album_slideshow` (`eyalgal`, `1.20.1`) — Google Photos shared album camera entity with blur-fill and slideshow controls
- `album_slideshow_pair_patch` (local, `1.0.0`, enabled via `album_slideshow_pair_patch:` in `configuration.yaml`) — update-proof runtime patch aligning paired-photo blur fill to the outer edges
- `plant_care` (local, `1.0.0`, enabled via `plant_care:` in `configuration.yaml`) — JSON-backed plant watering/feeding reminders (`sensor.plant_care_summary`, `plant_care.*` services)
- `music_mood_sync` (local, `2.1.1`, `aiosendspin==12.1.1`, enabled via `music_mood_sync:` in `configuration.yaml`) — native Sendspin `visualizer@v1` + `color@v1` driver for the 6 Govee H6008 tree bulbs over LAN UDP `4003` (`sensor.living_room_music_palette`)
- `mass_queue` (`droans`) — Music Assistant queue actions

## Lovelace Dashboards

| URL Path | Title | Mode | Icon | Purpose |
|---|---|---|---|---|
| `map` | Map | storage | `mdi:map` | Default map view |
| `echo-show-8` | Echo Show 8 | storage | `mdi:tablet-dashboard` | Existing Living Room Echo dashboard (kept untouched) |
| `bedroom-echo` | Bedroom Echo | storage | `mdi:tablet-dashboard` | Existing Bedroom Echo dashboard (kept untouched) |
| `photo-frame-lounge` | Photo-Frame Lounge | storage | `mdi:image-frame` | New Living Room Echo Show 8 dashboard (`custom:photo-frame-lounge-card`) |
| `bedroom-pixel` | Bedroom Pixel | storage | `mdi:cat` | New Bedroom Echo Show 5 dashboard (`custom:bedroom-pixel-card`) |

## Lovelace Module Resources (`/config/.storage/lovelace_resources`)

- `/album_slideshow_static/album-slideshow-card.js?v=1.20.0`
- `/local/community/mass-player-card/mass-player-card.js?v=1043277514-v2.9.7`
- `/local/community/ha-ani-weather-card/animated-weather-card.js?v=1422093813-v1.7.0`
- `/local/photo-frame-lounge-card.js?v=2.9.8`
- `/local/bedroom-pixel-card.js?v=2.7.3`

## Key Devices

- **Bedroom Echo** (`kiosk_satellite` / `bluetooth_proxy`, `2026.12.40`, ESPHome `2026.8.0`, device ID `24c40ff146c59231e85e2a0fb7bb7905`) + **Kiosk Satellite** app device (`b5cc1355f9611b22e8afcc5eed31f744`)
- **Living Room Echo** (`kiosk_satellite` / `bluetooth_proxy`, `2026.12.40`, ESPHome `2026.8.0`, device ID `3d9d5e6ced053104ef5688bb49349b3d`) + **Kiosk Satellite** app device (`ef6da1077ff84f741cf1e43c36744d6a`)
- **Bedroom Fan** (`VeSync`, `wifi-switch-1.3`, sw `2.125`) → `switch.bedroom_bedroom_fan`
- **Living Room Lights** (`VeSync`, `wifi-switch-1.3`, sw `2.125`) → `switch.living_room_living_room_lights` *(excluded from dashboards, scripts, and voice automations; reserved for future use)*
- **Living Room Govee Tree Bulbs (6× H6008, direct LAN UDP `4003`):** `light.living_room_left_tree_light_{low,mid,hi}` (`192.168.1.15/.17/.16`), `light.right_tree_light_{hi,mid,low}` (`192.168.1.18/.19/.21`)
- **TV Lights (H6160, cloud-only Platform API + AWS IoT):** `light.tv_lights`
- **Light groups (`packages/living_room_lights_music.yaml`):** `light.living_room_left`, `light.living_room_right`, `light.living_room_all_lights`
- **Fairy Lights** (`VeSync`, `wifi-switch-1.3`, sw `2.125`) → `switch.living_room_dining_room_lights`
- **Album Slideshow Living Room Photos** → `camera.album_slideshow_living_room_photos`
- **Home** (`Met.no`) → `weather.home`
- **Sun** → `sun.sun`
- Other media targets: Main TV (`NVIDIA SHIELD Android TV`), Bedroom TV (`Chromecast`), Living Room speaker (`Google Home Mini`), All Speakers (`Google Cast Group`)

## Core Entity Map Used by Cards & Automations

### Bedroom Echo
- Media: `media_player.bedroom_echo`, `switch.bedroom_echo_crossfade`, `switch.bedroom_echo_autoplay`
- Voice / Timers: `assist_satellite.bedroom_echo_assist_satellite`, `timer_list.bedroom_echo_timers`, `number.bedroom_echo_volume`, `number.bedroom_echo_assistant_volume`, `number.bedroom_echo_media_volume`
- Display / Brightness: `light.bedroom_echo_screen`, `switch.bedroom_echo_adaptive_brightness`, `sensor.bedroom_echo_panel_brightness`
- Night Clock / Screensaver: `switch.bedroom_echo_screensaver_active`, `switch.bedroom_echo_screensaver_brightness`, `number.bedroom_echo_screensaver_brightness_level`, `number.bedroom_echo_screensaver_timeout`, `number.bedroom_echo_screensaver_screen_off_after`
- Cache / Maintenance: `button.bedroom_echo_clear_cache`, `button.bedroom_echo_reload_page`, `button.bedroom_echo_restart_app`
- Diagnostics: `sensor.bedroom_echo_ram_available`, `sensor.bedroom_echo_ram_total`, `sensor.bedroom_echo_cpu_usage`, `sensor.bedroom_echo_cpu_temperature`, `sensor.bedroom_echo_app_version`, `sensor.bedroom_echo_ipv4_address`

### Living Room Echo
- Media: `media_player.living_room_echo`, `switch.living_room_echo_crossfade`, `switch.living_room_echo_autoplay`
- Voice / Timers: `assist_satellite.living_room_echo_assist_satellite`, `timer_list.living_room_echo_timers`, `number.living_room_echo_volume`, `number.living_room_echo_assistant_volume`, `number.living_room_echo_media_volume`
- Display / Screensaver: `light.living_room_echo_screen`, `switch.living_room_echo_adaptive_brightness`, `sensor.living_room_echo_panel_brightness`, `switch.living_room_echo_screensaver_active`, `switch.living_room_echo_screensaver_brightness`, `number.living_room_echo_screensaver_brightness_level`
- Cache / Maintenance: `button.living_room_echo_clear_cache`, `button.living_room_echo_reload_page`, `button.living_room_echo_restart_app`, `button.living_room_echo_restart_device`

### Shared Home & Slideshow Entities
- `weather.home`, `sun.sun`
- `switch.bedroom_bedroom_fan`, `switch.living_room_living_room_lights`, `switch.living_room_dining_room_lights`
- `camera.album_slideshow_living_room_photos`
- `button.album_slideshow_living_room_photos_previous_slide`, `button.album_slideshow_living_room_photos_next_slide`, `button.album_slideshow_living_room_photos_refresh_album`
- `switch.album_slideshow_living_room_photos_pause_slideshow`

> Note: No Echo devices were connected over USB/wireless `adb` during extraction (`adb devices -l` returned empty). Live Kiosk Satellite app entity attributes are exposed directly through Home Assistant as listed above.

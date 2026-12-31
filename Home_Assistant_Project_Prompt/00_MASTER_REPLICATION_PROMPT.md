# Home Assistant + Rooted Echo Show Replication Prompt

Use this prompt (along with the companion docs and `configs/` files in this folder) to replicate the complete Home Assistant OS + rooted Echo Show 5 & Echo Show 8 dashboard, audio, and voice-automation setup.

> **Security note:** No tokens, passwords, Wi-Fi credentials, SSH private keys, or `secrets.yaml` contents are included in this folder. Replace placeholders like `<HA_URL>`, `<MA_CONFIG_ENTRY_ID>`, and `<YOUR_TOKEN_FILE>` with your own values.

## Paste-Ready Master Prompt

You are setting up a self-hosted Home Assistant OS smart-home dashboard and voice satellite stack on a **Raspberry Pi 4 (64-bit)** with two rooted Echo Show devices running **Kiosk Satellite** (`2026.12.40`, ESPHome `2026.8.0`):

- **Living Room Echo** (Echo Show 8, `1280x800`) → hosts the **Photo-Frame Lounge** dashboard at `/photo-frame-lounge/lounge`
- **Bedroom Echo** (Echo Show 5, white bezel) → hosts the **Bedroom Pixel** cat window dashboard at `/bedroom-pixel/home`

Keep existing/legacy dashboards (`/bedroom-echo`, `/echo-show-8`) untouched on separate Lovelace views.

### 1. Core Platform & Add-ons
- Install **Home Assistant OS 18.5** / **Core 2026.12.3** / **Supervisor 2026.12.4** on `raspberrypi4-64` (LAN port `80`, no SSL).
- Install and start add-ons:
  - **Piper** `2.5.7` (local TTS)
  - **Whisper** `3.10.0` (local STT)
  - **Music Assistant** `2.11.2` (`d5369777_music_assistant`)
  - **Matter Server** `9.4.0`
  - **Terminal & SSH** `10.6.0`
  - (Optional, stopped by default) **Samba share** `12.11.0`
- Install custom integrations in `/config/custom_components/`:
  - `album_slideshow` (`1.20.1`, Google Photos shared album camera slideshow with blur-fill)
  - `album_slideshow_pair_patch` (copy from `configs/custom_components/album_slideshow_pair_patch/` and add `album_slideshow_pair_patch:` to `configuration.yaml` — update-proof runtime patch for paired-photo edge-aligned blur fill)
  - `plant_care` (copy from `configs/custom_components/plant_care/` and add `plant_care:` to `configuration.yaml` — JSON-backed plant watering/feeding reminders with `7d` / `14d` global safe minimums, per-plant overrides, and `sensor.plant_care_summary`)
  - `mass_queue` (Music Assistant queue actions)
- Install Lovelace marketplace plugins & custom cards (see `configs/lovelace_resources.json`):
  - `/album_slideshow_static/album-slideshow-card.js?v=1.20.0`
  - `/local/community/mass-player-card/mass-player-card.js?v=1043277514-v2.9.7`
  - `/local/community/ha-ani-weather-card/animated-weather-card.js?v=1422093813-v1.7.0`
  - `/local/photo-frame-lounge-card.js?v=2.9.8` (copy from `configs/photo-frame-lounge-card.js`)
  - `/local/bedroom-pixel-card.js?v=2.7.3` (copy from `configs/bedroom-pixel-card.js`)

### 2. Devices & Entity Wiring
- Pair both rooted Echo devices via Kiosk Satellite (ESPHome `bluetooth_proxy` + voice satellite) so each exposes:
  - `media_player.*` (via Music Assistant)
  - `assist_satellite.*`, `timer_list.*`, `number.*_volume`
  - `light.*_screen`, `switch.*_adaptive_brightness`, `sensor.*_panel_brightness`
  - `switch.*_screensaver_active`, `switch.*_screensaver_brightness`, `number.*_screensaver_brightness_level`
- Pair smart plugs (VeSync `wifi-switch-1.3`, firmware `2.125`):
  - `switch.bedroom_bedroom_fan`
  - `light.living_room_all_lights` (6 Govee H6008 tree bulbs + `light.tv_lights`; `switch.living_room_living_room_lights` is excluded)
  - `switch.living_room_dining_room_lights` (Fairy Lights)
- Ensure `weather.home` (Met.no) and `sun.sun` are enabled.
- Detailed entity registry map: see `01_SYSTEM_INVENTORY.md`.

### 3. Bedroom Pixel Dashboard (`/bedroom-pixel/home`)
Deploy `configs/bedroom-pixel-card.js` (`v2.7.3`) to `/config/www/bedroom-pixel-card.js` and register the Lovelace dashboard from `configs/lovelace.bedroom_pixel.json`.
Generate/deploy all 32 pixel-locked `1672x941` window-scene PNGs into `/config/www/bedroom_cat/` (see `02_BEDROOM_PIXEL_SPEC.md` and `05_ASSET_MANIFEST.md`).

Key behaviors to implement/verify:
- **11 scenes** driven by `sun.sun` solar phase (`dawn`, `sunrise`, `day`, `sunset`, `dusk`, `night`), `weather.home`, bedtime switch, daytime naps, and wake-on-10th-pet.
- **Locked polygon window clip masks** (`wx-clip-stars`, `wx-clip-outdoor-left`, `wx-clip-outdoor-right`) synced to rendered 16:9 image bounds so stars/rain/snow never spill onto window frames, cat, or interior walls.
- **Separate expression layers:**
  - `#cat-blink`: random blinking when awake, held closed for meditation/naps.
  - `#cat-music`: 6 blush-free smiling `*_music.png` sprites while audio plays (awake, not meditating/napping; pauses random blinking).
  - `#cat-happy`: 6 blushing `*_happy.png` sprites shown exclusively during petting (1.8s), layered above `#cat-music`.
- **Star Ocean 2–style animated SVG emotion bubbles** (GPU-composited transform/opacity only):
  - Music: twin beamed eighth notes bobbing out of phase
  - Ambient/Meditate menu open (awake): tilting amber `?`
  - Petting: pulsing pink heart with sparkles
  - Meditating: sequential green `• • •` dots
  - Sleeping/napping: stepped drifting `z Z`
  - Wake burst (10th pet): red `!` surprise burst (late wake taps 7–9 show blue sweat drop)
  - Weather/idle & ambient tracks: pop-in (~4s), shrink away, and rest (~5s)
- **Refined touch-site petting particles:** tiny inline SVG heart + 4-point sparkle (no raw emoji spam), 220 ms throttle, max 4 live particles.
- **Warm light 3D-beveled 6-button bottom rail** matching white Echo Show 5 bezel (`Bedroom Fan`, `All Lights`, `Night Clock`, `Set Alarm`, `Ambient`, `Meditate`). All ON/active states use warm yellow/amber glow (`#fffdf0` → `#fcefc7`, border `#deb24b`, halo `rgba(242, 198, 86, 0.45–0.52)`).
- **Left-side Sound Selector drawer** (long-press `Ambient` or `Meditate`; keeps cat visible on right; outside-click closes drawer except taps on cat):
  - Icon-only **Repeat** (ON by default for Ambient, OFF by default for Meditate) and **Shuffle** buttons.
  - Calls `music_assistant.play_media` (`media_type: track`, `enqueue: replace`, `radio_mode: false`) + `media_player.repeat_set`.
  - Strips trailing duration labels like `(8h)` from ambient track titles.
- **Left-side Display Brightness popover** (tap top-left clock/date/weather hero; mutually exclusive with sound drawer):
  - **Screen** slider (`light.bedroom_echo_screen`, fallback `sensor.bedroom_echo_panel_brightness`)
  - **Night (`1%`) / Low (`15%`) / Cozy (`45%`) / Bright (`100%`) / Auto** (`switch.bedroom_echo_adaptive_brightness`); `Night` disables adaptive brightness if on and highlights at `<= 2%`.
  - **Night Clock** slider (`number.bedroom_echo_screensaver_brightness_level`)
- **Night Clock button:** tap toggles local cat sleep and drops `light.bedroom_echo_screen` to `1%` (disabling adaptive brightness if on and restoring the previous level or `45%` on the second tap); long-press turns on `switch.bedroom_echo_screensaver_brightness`, sets `number.bedroom_echo_screensaver_brightness_level` to `1`, then turns on `switch.bedroom_echo_screensaver_active` (restores `20` on turn-off).
- **Thought-bubble rendering hygiene:** use a static `.thought-content` container inside `.thought-cloud` with `overflow: hidden` (never double-nest `.thought-emoji` inside an animated `.thought-emoji` wrapper, and avoid `filter: drop-shadow` on animated emojis to prevent Android WebView ghost/clipping artifacts).

### 4. Photo-Frame Lounge Dashboard (`/photo-frame-lounge/lounge`)
Deploy `configs/photo-frame-lounge-card.js` (`v2.9.8`) to `/config/www/photo-frame-lounge-card.js`, `configs/custom_components/music_mood_sync/` (`2.1.1`, `aiosendspin==12.1.1`) to `/config/custom_components/music_mood_sync/`, and register the Lovelace dashboard from `configs/lovelace.photo_frame_lounge.json` (see `03_PHOTO_FRAME_LOUNGE_SPEC.md`).
- **Update-proof paired-photo blur-fill patch:** Copy `configs/custom_components/album_slideshow_pair_patch/` to `/config/custom_components/album_slideshow_pair_patch/` and add `album_slideshow_pair_patch:` to `configuration.yaml`. It monkey-patches `album_slideshow.image_processing.pair_images` in memory at startup (`align_x="right"` / `"left"` for side-by-side pairs, `align_y="bottom"` / `"top"` for stacked pairs), pushing blur fill to the outer edges without editing `album_slideshow/` so updates never overwrite it.
- **Plant Care reminders (replaces Calendar dock switch):** Deploy `configs/custom_components/plant_care/` and add `plant_care:` to `configuration.yaml`. Global safe minimums default to `7` days water / `14` days feed; per-plant intervals override them. Visual-only notifications use a persistent screen-edge flash (amber for due today, red for overdue), a clickable summary line under the clock, and a dock badge on the **Plants** button (no audio alert). Tapping opens the Care List (`Water`/`Feed`/bulk/`Clear Edge Flash`) and Add/Settings tabs.
Optionally use `configs/photo_frame_bg.py` for standalone 1280×800 blurred-fill JPEG rendering from a Google Photos shared album.

### 5. Music Assistant, Scripts & Voice Automations
- Load 8 ambient tracks (`library://track/1359`–`1366`) and 16 meditation tracks (`library://track/1342`–`1358`) into Music Assistant (remap IDs in `scripts.yaml` and `bedroom-pixel-card.js` if your fresh MA instance assigns different numeric IDs).
- Deploy `configs/scripts.yaml` (6 scripts) and `configs/automations.yaml` (18 automations), updating the Music Assistant `config_entry_id` placeholder to match your install.
- **Critical ambient/meditation rule:** Always use `music_assistant.play_media` with `radio_mode: false` and `enqueue: replace`, followed by `media_player.repeat_set` (`one` for ambient, `off` for meditation). Never use plain `media_player.play_media`, which allows Music Assistant radio mode to auto-queue unrelated songs when an ambient track ends.
- Details & track manifest: see `04_VOICE_AND_AUDIO_SETUP.md`.

### 6. Verification & Caching Rules
- Run `ha core check` after editing YAML files.
- Remember `/local/` assets serve with `Cache-Control: public, max-age=2678400` (31 days). Always bump `?v=x.y.z` in `lovelace_resources` and run **Clear cache → Reload page** on each Echo Show kiosk after card updates.
- Never modify ESPHome `Node name` when changing mDNS hostnames.
- Verify every UI/device change on the actual Echo Show screen before marking it complete.

## Folder Contents

- `00_MASTER_REPLICATION_PROMPT.md` — this guide
- `01_SYSTEM_INVENTORY.md` — live hardware, versions, add-ons, devices, dashboards, and entities
- `02_BEDROOM_PIXEL_SPEC.md` — complete Bedroom Pixel (`v2.7.3`) technical & visual spec
- `03_PHOTO_FRAME_LOUNGE_SPEC.md` — Living Room Photo-Frame Lounge (`v2.9.8`), Lights Modal, `music_mood_sync` (`2.1.1`) & Plant Care spec
- `04_VOICE_AND_AUDIO_SETUP.md` — Music Assistant, radio-mode fix, scripts, and all 18 voice automations
- `05_ASSET_MANIFEST.md` — all 32 `/config/www/bedroom_cat/*.png` sprites and local helper files
- `configs/` — clean, secret-free reference copies of live YAML, JSON, JS, and Python files

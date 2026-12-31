# Asset Manifest

## Live Bedroom Pixel Sprites (`/config/www/bedroom_cat/`, 32 PNGs, ~75 MB)

All sprites are pixel-locked `1672x941` (16:9) PNGs so opacity crossfades and window clip masks stay aligned without shifting.

### Awake Scenes (6 scenes × 4 frames = 24 PNGs)
- **Sunny:** `bedroom_cat_sunny.png` (2.5M), `bedroom_cat_sunny_blink.png` (2.3M), `bedroom_cat_sunny_happy.png` (2.4M, blush), `bedroom_cat_sunny_music.png` (2.3M, no blush)
- **Cloudy:** `bedroom_cat_cloudy.png` (2.4M), `bedroom_cat_cloudy_blink.png` (2.3M), `bedroom_cat_happy.png` (2.2M, blush), `bedroom_cat_cloudy_music.png` (2.2M, no blush)
- **Cloudy Golden:** `bedroom_cat_cloudy_golden.png` (2.3M), `bedroom_cat_cloudy_golden_blink.png` (2.3M), `bedroom_cat_cloudy_golden_happy.png` (2.3M, blush), `bedroom_cat_cloudy_golden_music.png` (2.2M, no blush)
- **Cloudy Dusk:** `bedroom_cat_cloudy_dusk.png` (2.4M), `bedroom_cat_cloudy_dusk_blink.png` (2.3M), `bedroom_cat_cloudy_dusk_happy.png` (2.3M, blush), `bedroom_cat_cloudy_dusk_music.png` (2.2M, no blush)
- **Rain:** `bedroom_cat_rain.png` (2.5M), `bedroom_cat_rain_blink.png` (2.4M), `bedroom_cat_rain_happy.png` (2.4M, blush), `bedroom_cat_rain_music.png` (2.3M, no blush)
- **Night Awake:** `bedroom_cat_night_awake.png` (2.3M), `bedroom_cat_night_awake_blink.png` (2.3M), `bedroom_cat_night_awake_happy.png` (2.3M, blush), `bedroom_cat_night_awake_music.png` (2.2M, no blush)

### Sleeping / Weather Scenes (5 scenes = 8 PNGs)
- **Day Sleep:** `bedroom_cat_day_sleep.png` (2.2M), `bedroom_cat_day_sleep_inhale.png` (2.2M)
- **Sleet:** `bedroom_cat_sleet.png` (2.8M)
- **Snow Dusk:** `bedroom_cat_snow_dusk.png` (2.7M)
- **Snow Night:** `bedroom_cat_snow_night.png` (2.6M), `bedroom_cat_snow_night_inhale.png` (2.5M)
- **Night:** `bedroom_cat_night.png` (2.2M, loaded with `?v=3`), `bedroom_cat_night_inhale.png` (2.2M, loaded with `?v=3`)

> All 32 live sprite PNGs (`76 MB`) are bundled inside `assets/bedroom_cat/`, and 6 visual verification previews (`6.4 MB`) are bundled inside `assets/previews/` (`frame_preview.jpg`, `_blush_removed_final.png`, `_all_frames_window_check.png`, `_night_lock_compare.png`, `_mask_verify_final.png`, `_stars_expanded_verify.png`).

## Live Frontend JS Files (`/config/www/`)

- `bedroom-pixel-card.js` (`v2.7.3`, copied to `configs/bedroom-pixel-card.js`)
- `photo-frame-lounge-card.js` (`v2.9.8`, copied to `configs/photo-frame-lounge-card.js`)
- `custom_components/album_slideshow_pair_patch/` (`__init__.py`, `manifest.json`, copied to `configs/custom_components/album_slideshow_pair_patch/`)
- `custom_components/plant_care/` (`__init__.py`, `manifest.json`, `services.yaml`, copied to `configs/custom_components/plant_care/`)
- `community/mass-player-card/mass-player-card.js` (`v2.9.7`)
- `community/ha-ani-weather-card/animated-weather-card.js` (`v1.7.0`)

## Copied Reference Files (`Home_Assistant_Project_Prompt/configs/`)

- `configuration.yaml`
- `scripts.yaml`
- `automations.yaml`
- `lovelace_dashboards.json`
- `lovelace_resources.json`
- `lovelace.bedroom_pixel.json`
- `lovelace.photo_frame_lounge.json`
- `bedroom-pixel-card.js` (`v2.7.3`)
- `photo-frame-lounge-card.js` (`v2.9.8`)
- `custom_components/music_mood_sync/` (`2.1.1`, `manifest.json` + `__init__.py`; `sendspin_lights.key` omitted)
- `custom_components/album_slideshow_pair_patch/` (`__init__.py`, `manifest.json`)
- `custom_components/plant_care/` (`__init__.py`, `manifest.json`, `services.yaml`)
- `photo_frame_bg.py`

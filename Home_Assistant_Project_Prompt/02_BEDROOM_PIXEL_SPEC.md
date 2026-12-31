# Bedroom Pixel Cat Dashboard Specification (`v2.7.2`)

- **Dashboard URL:** `/bedroom-pixel/home` (`configs/lovelace.bedroom_pixel.json`)
- **Custom Card:** `/config/www/bedroom-pixel-card.js` (`configs/bedroom-pixel-card.js`, tag `bedroom-pixel-card`, `BPC_VERSION = "2.7.2"`)
- **Resource URL:** `/local/bedroom-pixel-card.js?v=2.7.2`
- **Target Device:** Rooted white-bezel **Echo Show 5** (`Bedroom Echo`)
- **Sprite Directory:** `/config/www/bedroom_cat/` (32 pixel-locked PNGs, ~75 MB total; only the active scene's PNGs stay decoded in RAM)

## Version History Summary (Key Features Built)

- `v2.5.0`: Left-side pixel-beveled Ambient & Meditate drawer (`#sound-drawer`), replacing navigation to `/bedroom-echo/ambient` & `/bedroom-echo/meditate`. Calls `music_assistant.play_media` (`enqueue: replace`, `radio_mode: false`) + `media_player.repeat_set`. Night Clock long-press sets minimum brightness (`1`) before enabling screensaver. Duration labels stripped on ambient display.
- `v2.5.1`: Question mark indicator over the cat when awake while picking from the Ambient or Meditate menu.
- `v2.5.2`: Removed `"Looping · Radio mode off"` / `"Single track · Radio mode off"` subtitle. Added icon-only **Repeat** (defaults ON for Ambient, OFF for Meditate) and **Shuffle** buttons.
- `v2.5.3`: Unified all ON/active button glows to retro cozy warm yellow/amber (`#fffdf0` → `#fcefc7`, border `#deb24b`, text `#7c5206`, halo `rgba(242, 198, 86, 0.45–0.52)`).
- `v2.5.4`: Outside-click dismissal on `#scene-stage` collapses the drawer when clicking outside `#sound-drawer` and `#cat-hotspot` (tapping the cat keeps it open).
- `v2.6.0`: Left-side **Display brightness popover** (`#brightness-drawer`) toggled by tapping the top-left clock/date/weather hero (`#hero-trigger`).
- `v2.7.0`: Wired the 6 pixel-matched **blush-free `*_music.png` frames** into `#cat-music` (used during music playback while keeping blushing `*_happy.png` exclusively for petting) and replaced the static thought cloud with **Star Ocean 2–style animated inline SVG emotion bubbles**.
- `v2.7.1`: Replaced raw emoji bursts at the petting touch point with tiny cohesive pixel-crisp SVG particles (heart + 4-point sparkle, `z`, sweat drop, 3-star wake burst) with a 220 ms throttle and 4-node DOM cap.
- `v2.7.2`: Added **`Night` (`1%`)** brightness preset to `#brightness-drawer` (auto-disables adaptive brightness; active highlight at `<= 2%`), wired the **Night Clock** dock button tap to save current brightness and drop screen brightness to `1%` (restoring previous level or `45%` on second tap), and fixed the thought-bubble emoji clipping/ghosting artifact by replacing the double-nested `.thought-emoji` wrapper with a static `.thought-content` container, adding `overflow: hidden` on `.thought-cloud`, and removing `filter: drop-shadow` from animated emojis.

## Scene Registry (11 Scenes)

| Scene Key | Base PNG | Blink PNG | Happy (Blush) PNG | Music (No Blush) PNG | Inhale PNG | Overlay | Awake |
|---|---|---|---|---|---|---|---|
| `sunny` | `bedroom_cat_sunny.png` | `bedroom_cat_sunny_blink.png` | `bedroom_cat_sunny_happy.png` | `bedroom_cat_sunny_music.png` | — | `sunny` | true |
| `cloudy` | `bedroom_cat_cloudy.png` | `bedroom_cat_cloudy_blink.png` | `bedroom_cat_happy.png` | `bedroom_cat_cloudy_music.png` | — | `none` | true |
| `cloudy_golden` | `bedroom_cat_cloudy_golden.png` | `bedroom_cat_cloudy_golden_blink.png` | `bedroom_cat_cloudy_golden_happy.png` | `bedroom_cat_cloudy_golden_music.png` | — | `golden` | true |
| `cloudy_dusk` | `bedroom_cat_cloudy_dusk.png` | `bedroom_cat_cloudy_dusk_blink.png` | `bedroom_cat_cloudy_dusk_happy.png` | `bedroom_cat_cloudy_dusk_music.png` | — | `dusk` | true |
| `rain` | `bedroom_cat_rain.png` | `bedroom_cat_rain_blink.png` | `bedroom_cat_rain_happy.png` | `bedroom_cat_rain_music.png` | — | `rain` | true |
| `night_awake` | `bedroom_cat_night_awake.png` | `bedroom_cat_night_awake_blink.png` | `bedroom_cat_night_awake_happy.png` | `bedroom_cat_night_awake_music.png` | — | `night` | true |
| `day_sleep` | `bedroom_cat_day_sleep.png` | — | — | — | `bedroom_cat_day_sleep_inhale.png` | `none` | false |
| `sleet` | `bedroom_cat_sleet.png` | — | — | — | — | `sleet` | false |
| `snow_dusk` | `bedroom_cat_snow_dusk.png` | — | — | — | — | `snow_dusk` | false |
| `snow_night` | `bedroom_cat_snow_night.png` | — | — | — | `bedroom_cat_snow_night_inhale.png` | `snow_night` | false |
| `night` | `bedroom_cat_night.png?v=3` | — | — | — | `bedroom_cat_night_inhale.png?v=3` | `night` | false |

## Window Overlay Clip Masks

Locked to rendered `1672 / 941` (16:9) image bounds via `ResizeObserver` (`_syncStageFrame()`):
- `.wx-clip-stars`: `polygon(8.2% 27.1%, 48.8% 27.1%, 48.8% 34.7%, 44.0% 36.2%, 39.0% 38.4%, 35.5% 45.3%, 29.0% 47.1%, 22.0% 43.1%, 15.0% 39.8%, 8.2% 41.3%)`
- `.wx-clip-outdoor-left`: `polygon(8.0% 27.1%, 49.3% 27.1%, 49.3% 53.3%, 40.0% 53.3%, 35.0% 59.2%, 34.0% 74.8%, 4.2% 74.8%)`
- `.wx-clip-outdoor-right`: `polygon(53.2% 27.1%, 75.5% 27.1%, 75.5% 41.7%, 82.8% 43.1%, 82.8% 51.9%, 74.5% 51.9%, 71.5% 46.0%, 66.0% 42.4%, 61.5% 47.5%, 59.0% 57.7%, 59.0% 74.8%, 53.2% 74.8%)`

## Blush Removal Method (for `*_music.png`)

The blush on petting is baked into the 6 `*_happy.png` PNG sprites (not CSS). The 6 blush-free `*_music.png` frames were generated deterministically in Python/PIL using cheek-region chroma matching against each sprite's own neutral right-cheek fur ring — preserving exact pink nose, tongue/mouth, whiskers, and scene lighting with zero AI drift.

## Star Ocean 2–Style Emotion Bubble States (Priority Order)

1. **`surprise` (`!`):** 10th pet waking a sleeping cat (~1.35s red double-pop).
2. **`heart`:** petting an awake cat (1.8s coral-pink heartbeat + sparkles).
3. **`question` (`?`):** Ambient/Meditate menu open while awake and not napping.
4. **`sleep` (`z Z`):** sleeping or daytime napping (late wake taps 7–9 show blue `sweat` drop).
5. **`ellipsis` (`• • •`):** meditating while awake (sequential green dots).
6. **Ambient track reaction:** pop-in (~3.8s), shrink out, rest (~2.6s).
7. **`music` (`♪ ♫`):** playing music while awake (alternating bouncing eighth notes).
8. **Weather/idle mood:** pop-in (~4.2s), shrink out, rest (~5.2s).

## Bottom Rail Controls (6 Buttons)

1. **Bedroom Fan** — toggles `switch.bedroom_bedroom_fan` (warm yellow ON glow)
2. **All Lights** — calls `script.toggle_all_house_lights` (warm yellow ON glow when any online Govee Living Room light or Fairy Lights `switch.living_room_dining_room_lights` is `on`; `switch.living_room_living_room_lights` is excluded)
3. **Night Clock** — tap toggles local cat sleep and drops `light.bedroom_echo_screen` to `1%` (disabling adaptive brightness if on, saving previous level to restore on second tap or defaulting to `45%`); long-press enables `switch.bedroom_echo_screensaver_brightness`, sets `number.bedroom_echo_screensaver_brightness_level` to `1`, then enables `switch.bedroom_echo_screensaver_active` (restores `20` on turn-off)
4. **Set Alarm** — navigates to `ks://alarms`
5. **Ambient** — tap calls `script.play_random_ambient_nature`; long-press opens left-side `#sound-drawer` (Repeat ON by default)
6. **Meditate** — tap calls `script.play_random_meditation`; long-press opens left-side `#sound-drawer` (Repeat OFF by default)

## Display Brightness Popover (`#brightness-drawer`)

Opened by tapping the top-left clock/date/weather hero (`#hero-trigger`). Mutually exclusive with `#sound-drawer`.
- **Screen slider:** `light.bedroom_echo_screen` (`brightness_pct: 1..100`, fallback readout `sensor.bedroom_echo_panel_brightness`)
- **Presets:** `Night (1%)` (auto-disables adaptive brightness; active at `<= 2%`), `Low (15%)`, `Cozy (45%)`, `Bright (100%)`, `Auto` (`switch.bedroom_echo_adaptive_brightness`)
- **Night Clock slider:** `number.bedroom_echo_screensaver_brightness_level`

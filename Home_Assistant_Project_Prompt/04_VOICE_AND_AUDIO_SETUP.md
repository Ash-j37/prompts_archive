# Voice & Music Assistant Audio Setup

## Critical Incident & Fix: Ambient Radio Mode ("Celebrate" at 6 AM)

- **Root cause:** `Thunderstorm on the Beach` (`library://track/1366`) had a real audio duration of `18,851s` (~5h 14m 11s), not 8h. Starting it via plain `media_player.play_media` left Music Assistant radio mode enabled, so when it ended at `06:04:30`, Music Assistant auto-queued a "similar" song (`Celebrate` by Eric Thomas, `library://track/797`) at `06:04:32`.
- **Permanent fix (live in `scripts.yaml` and `bedroom-pixel-card.js`):**
  1. Call `music_assistant.play_media` with `media_type: track`, `enqueue: replace`, and **`radio_mode: false`**.
  2. Immediately follow with `media_player.repeat_set`:
     - Ambient tracks: `repeat: one`
     - Meditation tracks: `repeat: off`
  3. Strip trailing duration labels like `(8h)` from ambient track titles in `scripts.yaml` and card display.

## Ambient Nature Tracks (8 tracks, Repeat ONE)

| Title | Music Assistant URI | Categories |
|---|---|---|
| Thunderstorm on the Beach | `library://track/1366` | thunder, rain, beach, water |
| Crackling Campfire | `library://track/1360` | fire, night |
| Blazing Fireplace | `library://track/1359` | fire |
| Sunset Beach Waves | `library://track/1365` | beach, water |
| Rainforest Storm | `library://track/1364` | forest, rain, thunder, water |
| Daytime Rainforest | `library://track/1361` | forest, water |
| Mountain Stream | `library://track/1362` | water, forest |
| Rain on a Tent | `library://track/1363` | rain |

## Meditation Tracks (16 tracks, Repeat OFF)

| Title | Duration | Music Assistant URI |
|---|---|---|
| Box Breathing 4-4-4-4 | 5.5m | `library://track/1342` |
| 4-7-8 Sleep Breathing | 5.2m | `library://track/1344` |
| Breathing Meditation | 5m | `library://track/1352` |
| Body Scan for Sleep | 13m | `library://track/1351` |
| Short Body Scan | 3m | `library://track/1349` |
| Breath, Sound, Body | 12m | `library://track/1353` |
| Complete Meditation | 19m | `library://track/1345` |
| Loving Kindness | 9m | `library://track/1350` |
| Working with Difficulties | 7m | `library://track/1346` |
| Body & Sound | 3m | `library://track/1354` |
| Health Body Scan | 14m | `library://track/1356` |
| Loving Kindness | 11m | `library://track/1357` |
| Difficulties & Calm | 8m | `library://track/1347` |
| Tibetan Singing Bowls | 8m | `library://track/1348` |
| Guided Resonant Breathing | — | `library://track/1355` |
| Resonant Breathing Tones | 20m | `library://track/1358` |

> When replicating onto a new Music Assistant install, replace `config_entry_id: 01MAQ213WGMR2AH8QB455W8D79` in `scripts.yaml` and remap any `library://track/<id>` URIs if your imported track IDs differ.

## Scripts (6 total, in `configs/scripts.yaml`)

- `script.pomodoro_cycle` — multi-round Focus + Break cycle on Living Room Echo (`mode: restart`)
- `script.play_spotify_async` — resume or start random Spotify playlist/album via Music Assistant (`mode: restart`)
- `script.play_spotify_query_async` — search/play specific Spotify playlist, artist, album, or genre (`mode: restart`)
- `script.play_random_ambient_nature` — category-filtered ambient playback with `radio_mode: false` and `repeat: one` (`mode: restart`)
- `script.toggle_all_house_lights` — toggles all online Govee Living Room lights (6 H6008 tree bulbs + `light.tv_lights`) + Fairy Lights `switch.living_room_dining_room_lights` (`mode: single`; excludes `switch.living_room_living_room_lights`)
- `script.play_random_meditation` — category-filtered meditation playback with `radio_mode: false` and `repeat: off` (`mode: restart`)

## Automations (18 total, in `configs/automations.yaml`)

- `play_spotify_voice` — Play Spotify via Voice
- `play_spotify_query_voice` — Play Spotify Playlist or Song via Voice
- `cancel_echo_timer_voice` — Cancel Living Room Echo Timer by Voice
- `return_dashboard_after_last_timer` — Return to Dashboard After Last Timer
- `start_echo_timer_natural_voice` — Start Living Room Echo Timer (Natural Phrases)
- `pause_resume_echo_timer_voice` — Pause and Resume Living Room Echo Timer by Voice
- `pomodoro_timer_voice` — Pomodoro Timer by Voice
- `stop_everything_echo_voice` — Stop Everything on Living Room Echo
- `living_room_echo_theme_by_sun` — Living Room Echo Theme by Sun
- `time_for_bed_routine` — Time for bed (turns off `input_boolean.living_room_music_mode` if on + 300 ms delay, turns off `light.living_room_all_lights` + Fairy Lights `switch.living_room_dining_room_lights`, turns on fan + dim night clocks)
- `exit_bedtime_mode_routine` — Exit bedtime mode
- `turn_on_all_lights_by_voice` — Turn on all lights by voice (`light.turn_on` on `light.living_room_all_lights` + `switch.turn_on` on `switch.living_room_dining_room_lights`; excludes `switch.living_room_living_room_lights`)
- `turn_off_all_lights_by_voice` — Turn off all lights by voice (turns off `input_boolean.living_room_music_mode` if on + 300 ms delay, `light.turn_off` on `light.living_room_all_lights` + `switch.turn_off` on `switch.living_room_dining_room_lights`; excludes `switch.living_room_living_room_lights`)
- `play_ambient_nature_by_voice` — Play Ambient Nature Sounds by Voice (8 category triggers)
- `play_meditation_by_voice` — Play Meditation by Voice (8 category triggers)
- `volume_up_down_by_voice` — Volume Up and Down by Voice (13 triggers, targets real `number.*_echo_volume`)
- `volume_all_devices_by_voice` — Volume Control All Devices by Voice (6 triggers)
- `volume_set_exact_by_voice` — Set Exact Volume by Voice (3 triggers, 0–10 or 0–100%)

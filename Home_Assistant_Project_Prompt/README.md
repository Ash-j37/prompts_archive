# Home Assistant Project Prompt Package

Self-contained, secret-free documentation, configs, custom cards, and visual assets extracted from the live Raspberry Pi (`HAOS 18.5` / `Core 2026.12.3`) and Echo Show dashboards (**Bedroom Pixel `v2.7.3`** and **Photo-Frame Lounge `v2.9.8`**).

## Quick Start

1. Read **`00_MASTER_REPLICATION_PROMPT.md`** and paste it into a new setup session.
2. Replace placeholders (`<HA_URL>`, Music Assistant `config_entry_id`, track IDs if re-imported) with your own values.
3. Copy `configs/` files and `assets/bedroom_cat/` sprites to Home Assistant `/config/`.
4. Run `ha core check`, bump `?v=` on Lovelace module resources, and run **Clear cache → Reload page** on each Echo Show kiosk.

## Documentation

| File | Contents |
|---|---|
| `00_MASTER_REPLICATION_PROMPT.md` | Paste-ready end-to-end replication prompt and rules |
| `01_SYSTEM_INVENTORY.md` | Host, add-on versions, custom integrations, devices, dashboards, and entity map |
| `02_BEDROOM_PIXEL_SPEC.md` | Bedroom Echo `bedroom-pixel-card.js` (`v2.7.3`) scenes, masks, bubbles, drawers, and brightness popover |
| `03_PHOTO_FRAME_LOUNGE_SPEC.md` | Living Room Echo `photo-frame-lounge-card.js` (`v2.9.8`), Lights Modal, `music_mood_sync` (`2.1.1`), `plant_care`, `album_slideshow_pair_patch`, and `photo_frame_bg.py` |
| `04_VOICE_AND_AUDIO_SETUP.md` | Music Assistant track lists, `radio_mode: false` fix, 6 scripts, and 18 voice automations |
| `05_ASSET_MANIFEST.md` | Complete list of bundled sprites, previews, and frontend JS files |

## Configs (`configs/`)

- `configuration.yaml`, `scripts.yaml`, `automations.yaml`
- `lovelace_dashboards.json`, `lovelace_resources.json`
- `lovelace.bedroom_pixel.json`, `lovelace.photo_frame_lounge.json`
- `bedroom-pixel-card.js` (`v2.7.3`), `photo-frame-lounge-card.js` (`v2.9.8`), `photo_frame_bg.py`, `custom_components/music_mood_sync/` (`2.1.1`)
- `custom_components/album_slideshow_pair_patch/` (`__init__.py`, `manifest.json` — update-proof runtime blur-fill patch)
- `custom_components/plant_care/` (`__init__.py`, `manifest.json`, `services.yaml` — plant watering/feeding tracker)

## Assets (`assets/`)

- `assets/bedroom_cat/` — all 32 live `1672x941` sprite PNGs (76 MB)
- `assets/previews/` — 6 visual verification images (6.4 MB)

> **Security:** No tokens, passwords, SSH keys, or `secrets.yaml` contents are included in this folder.

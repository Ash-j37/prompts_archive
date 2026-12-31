#!/usr/bin/env python3
"""
photo_frame_bg.py — Fetch a photo from a shared Google Photos album and render
a 1280x800 blurred-fill background JPEG for the Echo Show 8 Photo-Frame Lounge.

Dry run (no device changes):
    python3 photo_frame_bg.py --album "https://photos.app.goo.gl/..." --dry-run

Push mode (reserved for a separate dashboard screen; disabled during dry runs):
    python3 photo_frame_bg.py --album "https://photos.app.goo.gl/..." --output frame.jpg
"""

from __future__ import annotations

import argparse
import io
import json
import os
import random
import re
import sys
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps

TARGET_W = 1280
TARGET_H = 800
USER_AGENT = (
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)
# Matches Google Photos album media URLs (excludes small profile avatars under /a/).
MEDIA_URL_RE = re.compile(r'https://lh3\.googleusercontent\.com/pw/[A-Za-z0-9_\-]+')


def fetch_url_bytes(url: str, timeout: int = 20) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def get_album_photo_urls(album_url: str) -> list[str]:
    html = fetch_url_bytes(album_url).decode("utf-8", errors="ignore")
    # Preserve order while deduplicating base URLs (strip any trailing =w... params).
    seen: set[str] = set()
    urls: list[str] = []
    for match in MEDIA_URL_RE.findall(html):
        if match not in seen:
            seen.add(match)
            urls.append(match)
    return urls


def pick_next_url(urls: list[str], state_path: Path) -> tuple[str, int, int]:
    """Shuffle through all photos once before repeating."""
    state: dict = {"remaining": [], "shown": 0}
    if state_path.exists():
        try:
            loaded = json.loads(state_path.read_text(encoding="utf-8"))
            if isinstance(loaded, dict):
                state = loaded
        except (json.JSONDecodeError, OSError):
            pass

    url_set = set(urls)
    remaining = [u for u in state.get("remaining", []) if u in url_set]
    if not remaining:
        remaining = list(urls)
        random.shuffle(remaining)

    chosen = remaining.pop(0)
    shown = int(state.get("shown", 0)) + 1
    state_path.parent.mkdir(parents=True, exist_ok=True)
    state_path.write_text(
        json.dumps({"remaining": remaining, "shown": shown}, indent=2),
        encoding="utf-8",
    )
    return chosen, len(urls) - len(remaining), len(urls)


def add_corner_scrims(img: Image.Image) -> Image.Image:
    """Apply smooth, banding-free dark gradients in the top-left and bottom-left."""
    base = img.convert("RGBA")
    mask = Image.new("L", base.size, 0)
    draw = ImageDraw.Draw(mask)

    # Smooth top-left ellipse behind date, clock, weather, and forecast bar
    draw.ellipse((-int(TARGET_W * 0.28), -int(TARGET_H * 0.28), int(TARGET_W * 0.56), int(TARGET_H * 0.44)), fill=115)
    # Soft bottom strip behind Now Playing player
    draw.rectangle((0, int(TARGET_H * 0.78), TARGET_W, TARGET_H), fill=75)
    mask = mask.filter(ImageFilter.GaussianBlur(radius=95))

    scrim = Image.new("RGBA", base.size, (10, 12, 20, 255))
    scrim.putalpha(mask)
    return Image.alpha_composite(base, scrim).convert("RGB")


def render_frame(raw_bytes: bytes, blur_radius: int = 28) -> tuple[Image.Image, tuple[int, int]]:
    src = Image.open(io.BytesIO(raw_bytes))
    src = ImageOps.exif_transpose(src).convert("RGB")
    orig_size = src.size

    # Background: cover-fill, heavily blurred, slightly dimmed so foreground pops
    bg = ImageOps.fit(src, (TARGET_W, TARGET_H), method=Image.Resampling.LANCZOS)
    bg = bg.filter(ImageFilter.GaussianBlur(radius=blur_radius))
    bg = ImageEnhance.Brightness(bg).enhance(0.72)

    # Foreground: contain inside 1280x800 without cropping
    fg = ImageOps.contain(src, (TARGET_W, TARGET_H), method=Image.Resampling.LANCZOS)
    offset_x = (TARGET_W - fg.width) // 2
    offset_y = (TARGET_H - fg.height) // 2
    bg.paste(fg, (offset_x, offset_y))

    final = add_corner_scrims(bg)
    return final, orig_size


def reload_echo_dashboard(echo_url: str, token_file: Path, dashboard: str) -> None:
    token = token_file.read_text(encoding="utf-8").strip()
    if not token:
        raise ValueError("Token file is empty.")
    endpoint = f"{echo_url.rstrip('/')}/api/commands/loadDashboard"
    payload = json.dumps({"dashboard": dashboard}).encode("utf-8")
    req = urllib.request.Request(
        endpoint,
        data=payload,
        method="POST",
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        },
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        print(f"Echo reload response: HTTP {resp.status}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Build blurred 1280x800 background from Google Photos shared album.")
    parser.add_argument("--album", required=True, help="Google Photos shared album URL (https://photos.app.goo.gl/...)")
    parser.add_argument("--output", default="/config/www/frame.jpg", help="Output JPEG path")
    parser.add_argument("--state", default="/config/scripts/photo_frame_state.json", help="Shuffle state JSON path")
    parser.add_argument("--blur", type=int, default=28, help="Gaussian blur radius for side fill")
    parser.add_argument("--echo-url", default="", help="Optional Kiosk Satellite URL, e.g. http://livingroomecho.local:2324")
    parser.add_argument("--token-file", default="", help="Optional path to a file containing a long-lived Bearer token")
    parser.add_argument("--dashboard", default="ks://dashboard/photo-frame-lounge", help="Separate dashboard link to reload")
    parser.add_argument("--dry-run", action="store_true", help="Only render locally; do not contact the Echo")
    args = parser.parse_args()

    urls = get_album_photo_urls(args.album)
    if not urls:
        print("ERROR: No photo URLs found in the shared album page.", file=sys.stderr)
        return 1

    base_url, pos, total = pick_next_url(urls, Path(args.state))
    download_url = f"{base_url}=w{TARGET_W * 2}-h{TARGET_H * 2}"
    raw = fetch_url_bytes(download_url)

    frame, orig_size = render_frame(raw, blur_radius=args.blur)
    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = out_path.with_suffix(".tmp.jpg")
    frame.save(tmp_path, format="JPEG", quality=90, optimize=True)
    os.replace(tmp_path, out_path)

    print(f"Album photos found: {total}")
    print(f"Selected photo: {pos}/{total} (downloaded {orig_size[0]}x{orig_size[1]})")
    print(f"Saved: {out_path.resolve()} ({out_path.stat().st_size // 1024} KB)")
    if args.dry_run:
        print("Mode: DRY RUN (Echo Show 8 was not touched).")
        return 0

    if args.echo_url and args.token_file:
        reload_echo_dashboard(args.echo_url, Path(args.token_file), args.dashboard)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

"""Persistent runtime patch for album_slideshow paired-photo blur fill.

Lives outside custom_components/album_slideshow/ so updates to album_slideshow
never overwrite it. Aligns paired photos flush against the center divider
when fill_mode == "blur", pushing blur fill strictly to the outer edges.
"""

from __future__ import annotations

import logging
from typing import Any

from PIL import Image, ImageEnhance, ImageFilter

DOMAIN = "album_slideshow_pair_patch"
_LOGGER = logging.getLogger(__name__)


def _blur_fill_aligned(
    ip: Any,
    img: Image.Image,
    target_w: int,
    target_h: int,
    hints: Any = None,
    brightness: float = 1.0,
    align_x: str = "center",
    align_y: str = "center",
) -> Image.Image:
    bg = ip._resize_cover(img, target_w, target_h).filter(
        ImageFilter.GaussianBlur(radius=24)
    )
    if brightness < 1:
        dimmed = ImageEnhance.Brightness(bg).enhance(max(0.0, brightness))
        ip.safe_close(bg)
        bg = dimmed
    src_w, src_h = img.size
    if src_w <= 0 or src_h <= 0:
        return bg
    scale = min(target_w / src_w, target_h / src_h)
    new_w = max(1, int(src_w * scale))
    new_h = max(1, int(src_h * scale))
    fg = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
    ip._debug_uncropped(fg, hints)
    rgb_fg = fg if fg.mode == "RGB" else fg.convert("RGB")
    if align_x == "left":
        paste_x = 0
    elif align_x == "right":
        paste_x = target_w - new_w
    else:
        paste_x = (target_w - new_w) // 2
    if align_y == "top":
        paste_y = 0
    elif align_y == "bottom":
        paste_y = target_h - new_h
    else:
        paste_y = (target_h - new_h) // 2
    bg.paste(rgb_fg, (paste_x, paste_y))
    if rgb_fg is not fg:
        ip.safe_close(rgb_fg)
    ip.safe_close(fg)
    return bg


def apply_patch() -> bool:
    """Apply edge-aligned blur-fill patch to album_slideshow.image_processing."""
    try:
        from custom_components.album_slideshow import image_processing as ip
    except Exception as err:  # pragma: no cover
        _LOGGER.warning("Could not import album_slideshow.image_processing: %s", err)
        return False

    required = ("pair_images", "FILL_BLUR", "_resize_cover", "_debug_uncropped", "safe_close")
    missing = [name for name in required if not hasattr(ip, name)]
    if missing:
        _LOGGER.warning(
            "Skipping pair blur patch; missing expected symbols on image_processing: %s",
            ", ".join(missing),
        )
        return False

    orig_pair_images = ip.pair_images
    if getattr(orig_pair_images, "_edge_blur_patched", False):
        return True

    def patched_pair_images(
        img1: Image.Image,
        img2: Image.Image,
        target_w: int,
        target_h: int,
        fill_mode: str,
        portrait_canvas: bool,
        divider: int,
        divider_fill: tuple[int, int, int] | tuple[int, int, int, int],
        transparent_divider: bool,
        hints1: Any = None,
        hints2: Any = None,
        blur_brightness: float = 1.0,
    ) -> Image.Image:
        if fill_mode != ip.FILL_BLUR:
            return orig_pair_images(
                img1,
                img2,
                target_w,
                target_h,
                fill_mode,
                portrait_canvas,
                divider,
                divider_fill,
                transparent_divider,
                hints1,
                hints2,
                blur_brightness,
            )

        canvas_mode = "RGBA" if transparent_divider else "RGB"
        canvas = Image.new(canvas_mode, (target_w, target_h), divider_fill)

        if portrait_canvas:
            top_h = max(1, (target_h - divider) // 2)
            bottom_h = max(1, target_h - divider - top_h)
            top_img = _blur_fill_aligned(
                ip,
                img1,
                target_w,
                top_h,
                hints=hints1,
                brightness=blur_brightness,
                align_x="center",
                align_y="bottom",
            )
            bottom_img = _blur_fill_aligned(
                ip,
                img2,
                target_w,
                bottom_h,
                hints=hints2,
                brightness=blur_brightness,
                align_x="center",
                align_y="top",
            )
            canvas.paste(top_img.convert(canvas_mode), (0, 0))
            canvas.paste(bottom_img.convert(canvas_mode), (0, top_h + divider))
            ip.safe_close(top_img)
            ip.safe_close(bottom_img)
            return canvas

        left_w = max(1, (target_w - divider) // 2)
        right_w = max(1, target_w - divider - left_w)
        left_img = _blur_fill_aligned(
            ip,
            img1,
            left_w,
            target_h,
            hints=hints1,
            brightness=blur_brightness,
            align_x="right",
            align_y="center",
        )
        right_img = _blur_fill_aligned(
            ip,
            img2,
            right_w,
            target_h,
            hints=hints2,
            brightness=blur_brightness,
            align_x="left",
            align_y="center",
        )
        canvas.paste(left_img.convert(canvas_mode), (0, 0))
        canvas.paste(right_img.convert(canvas_mode), (left_w + divider, 0))
        ip.safe_close(left_img)
        ip.safe_close(right_img)
        return canvas

    patched_pair_images._edge_blur_patched = True  # type: ignore[attr-defined]
    ip.pair_images = patched_pair_images
    _LOGGER.info(
        "Applied persistent edge-aligned blur-fill patch to album_slideshow.image_processing.pair_images"
    )
    return True


async def async_setup(hass: Any, config: dict[str, Any]) -> bool:
    """Set up the album_slideshow pair blur patch."""
    apply_patch()
    return True

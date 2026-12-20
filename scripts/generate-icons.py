"""Generate the QR Studio icon set.

Run with: python scripts/generate-icons.py
Tweak the colors or pattern below, re-run, then rebuild the Tauri app.
"""

from __future__ import annotations

import io
import struct
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src-tauri" / "icons"
S = 2048

TOP = (118, 92, 255)
BOTTOM = (67, 18, 158)
WHITE = (255, 255, 255, 255)


def gradient_base() -> Image.Image:
    strip = Image.new("RGB", (1, S))
    pixels = strip.load()
    for y in range(S):
        t = y / (S - 1)
        t = t * t * (3 - 2 * t)
        pixels[0, y] = tuple(round(TOP[c] + (BOTTOM[c] - TOP[c]) * t) for c in range(3))

    base = strip.resize((S, S), Image.Resampling.BILINEAR).convert("RGBA")

    glow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse(
        (int(S * 0.02), int(-S * 0.28), int(S * 0.98), int(S * 0.58)),
        fill=(226, 214, 255, 78),
    )
    glow = glow.filter(ImageFilter.GaussianBlur(S * 0.10))
    return Image.alpha_composite(base, glow)


def rounded_corners(image: Image.Image, radius_ratio: float = 0.225) -> Image.Image:
    mask = Image.new("L", (S, S), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (0, 0, S - 1, S - 1), radius=int(S * radius_ratio), fill=255
    )
    result = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    result.paste(image, (0, 0), mask)
    return result


def draw_motif(canvas: Image.Image) -> None:
    mask = Image.new("L", (S, S), 0)
    draw = ImageDraw.Draw(mask)
    pad = int(S * 0.17)
    area = S - 2 * pad
    finder = int(area * 0.295)
    ring = int(finder / 7)

    def finder_pattern(x: int, y: int) -> None:
        draw.rounded_rectangle((x, y, x + finder, y + finder), radius=int(finder * 0.22), fill=255)
        draw.rounded_rectangle(
            (x + ring, y + ring, x + finder - ring, y + finder - ring),
            radius=int(ring * 1.5),
            fill=0,
        )
        draw.rounded_rectangle(
            (x + 2 * ring, y + 2 * ring, x + finder - 2 * ring, y + finder - 2 * ring),
            radius=int(ring),
            fill=255,
        )

    finders = [
        (pad, pad),
        (S - pad - finder, pad),
        (pad, S - pad - finder),
    ]
    for x, y in finders:
        finder_pattern(x, y)

    cells = 9
    cell = area / cells
    for row in range(cells):
        for col in range(cells):
            cx = pad + (col + 0.5) * cell
            cy = pad + (row + 0.5) * cell
            if row >= 6 and col >= 6:
                continue
            if any(
                x - cell * 0.35 <= cx <= x + finder + cell * 0.35
                and y - cell * 0.35 <= cy <= y + finder + cell * 0.35
                for x, y in finders
            ):
                continue
            if (row * 3 + col * 5) % 7 not in (0, 1, 3):
                continue
            size = cell * 0.52
            draw.rounded_rectangle(
                (cx - size / 2, cy - size / 2, cx + size / 2, cy + size / 2),
                radius=size * 0.28,
                fill=255,
            )

    # Small alignment pattern in the free bottom-right corner.
    align = area * 0.17
    ax = pad + area * 0.72
    ay = pad + area * 0.72
    step = align / 5
    draw.rounded_rectangle((ax, ay, ax + align, ay + align), radius=align * 0.2, fill=255)
    draw.rounded_rectangle(
        (ax + step, ay + step, ax + align - step, ay + align - step),
        radius=step,
        fill=0,
    )
    draw.rounded_rectangle(
        (ax + 2 * step, ay + 2 * step, ax + align - 2 * step, ay + align - 2 * step),
        radius=step * 0.7,
        fill=255,
    )

    canvas.paste(Image.new("RGBA", (S, S), WHITE), (0, 0), mask)


def save_icns(image: Image.Image, path: Path) -> None:
    entries = []
    for size, kind in [
        (16, b"icp4"),
        (32, b"icp5"),
        (128, b"ic07"),
        (256, b"ic08"),
        (512, b"ic09"),
    ]:
        buffer = io.BytesIO()
        image.resize((size, size), Image.Resampling.LANCZOS).save(buffer, format="PNG")
        chunk = buffer.getvalue()
        entries.append(kind + struct.pack(">I", len(chunk) + 8) + chunk)
    body = b"".join(entries)
    path.write_bytes(b"icns" + struct.pack(">I", len(body) + 8) + body)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    base = gradient_base()

    rounded = rounded_corners(base)
    draw_motif(rounded)

    square = base.copy()
    draw_motif(square)

    sizes = {
        "icon.png": (rounded, 512),
        "128x128.png": (rounded, 128),
        "128x128@2x.png": (rounded, 256),
        "32x32.png": (rounded, 32),
    }
    store_sizes = [30, 44, 71, 89, 107, 142, 150, 284, 310]
    for size in store_sizes:
        sizes[f"Square{size}x{size}Logo.png"] = (square, size)
    sizes["StoreLogo.png"] = (square, 50)

    for name, (source, size) in sizes.items():
        source.resize((size, size), Image.Resampling.LANCZOS).save(OUT / name)

    rounded.save(
        OUT / "icon.ico",
        format="ICO",
        sizes=[(size, size) for size in (16, 24, 32, 48, 64, 128, 256)],
    )
    save_icns(rounded, OUT / "icon.icns")
    print(f"Wrote {len(sizes)} PNGs, icon.ico and icon.icns to {OUT}")


if __name__ == "__main__":
    main()

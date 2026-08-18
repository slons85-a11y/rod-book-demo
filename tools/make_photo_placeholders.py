#!/usr/bin/env python3
"""Draw four schematic placeholder PNGs (not portraits). Stdlib only."""

from __future__ import annotations

import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTS = [
    ROOT / "fixtures" / "demo-rod" / "media" / "placeholders",
    ROOT / "site" / "media" / "placeholders",
]

BG = (239, 232, 216)
INK = (28, 25, 21)
ACCENT = (47, 93, 80)
ACCENT2 = (139, 58, 42)
LINE = (207, 197, 180)
CARD = (255, 253, 248)


def write_png(path: Path, pixels: list[list[tuple[int, int, int]]]) -> None:
    h = len(pixels)
    w = len(pixels[0])
    raw = b"".join(b"\x00" + b"".join(bytes(px) for px in row) for row in pixels)

    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b""))


def canvas(w: int, h: int, color=BG) -> list[list[tuple[int, int, int]]]:
    return [[color for _ in range(w)] for _ in range(h)]


def setp(px, x, y, c):
    if 0 <= y < len(px) and 0 <= x < len(px[0]):
        px[y][x] = c


def fill_rect(px, x0, y0, x1, y1, c):
    for y in range(int(y0), int(y1)):
        for x in range(int(x0), int(x1)):
            setp(px, x, y, c)


def fill_circle(px, cx, cy, r, c):
    r2 = r * r
    for y in range(int(cy - r), int(cy + r) + 1):
        for x in range(int(cx - r), int(cx + r) + 1):
            if (x - cx) ** 2 + (y - cy) ** 2 <= r2:
                setp(px, x, y, c)


def fill_triangle(px, a, b, d, c):
    xs = [a[0], b[0], d[0]]
    ys = [a[1], b[1], d[1]]
    for y in range(min(ys), max(ys) + 1):
        for x in range(min(xs), max(xs) + 1):
            def edge(p, q, r):
                return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
            w0 = edge(b, d, (x, y))
            w1 = edge(d, a, (x, y))
            w2 = edge(a, b, (x, y))
            if (w0 >= 0 and w1 >= 0 and w2 >= 0) or (w0 <= 0 and w1 <= 0 and w2 <= 0):
                setp(px, x, y, c)


def person_m() -> list[list[tuple[int, int, int]]]:
    px = canvas(160, 160)
    fill_rect(px, 8, 8, 152, 152, CARD)
    fill_circle(px, 80, 48, 22, ACCENT)
    fill_rect(px, 52, 74, 108, 128, ACCENT)
    fill_rect(px, 58, 128, 78, 148, INK)
    fill_rect(px, 82, 128, 102, 148, INK)
    return px


def person_f() -> list[list[tuple[int, int, int]]]:
    px = canvas(160, 160)
    fill_rect(px, 8, 8, 152, 152, CARD)
    fill_circle(px, 80, 46, 20, ACCENT2)
    fill_triangle(px, (80, 68), (38, 148), (122, 148), ACCENT2)
    return px


def place() -> list[list[tuple[int, int, int]]]:
    px = canvas(240, 180, BG)
    fill_rect(px, 12, 12, 228, 168, CARD)
    fill_rect(px, 28, 78, 108, 150, ACCENT)
    fill_triangle(px, (68, 42), (22, 80), (114, 80), INK)
    fill_rect(px, 128, 90, 210, 150, ACCENT)
    fill_triangle(px, (169, 52), (122, 92), (216, 92), INK)
    fill_rect(px, 48, 110, 68, 150, CARD)
    fill_rect(px, 148, 108, 168, 128, CARD)
    fill_rect(px, 178, 108, 198, 128, CARD)
    return px


def church() -> list[list[tuple[int, int, int]]]:
    px = canvas(240, 180, BG)
    fill_rect(px, 12, 12, 228, 168, CARD)
    fill_rect(px, 78, 78, 162, 152, ACCENT)
    fill_triangle(px, (120, 28), (64, 82), (176, 82), ACCENT2)
    fill_rect(px, 116, 18, 124, 36, INK)
    fill_rect(px, 108, 24, 132, 30, INK)
    fill_rect(px, 104, 118, 136, 152, CARD)
    fill_circle(px, 120, 118, 16, CARD)
    return px


def main() -> None:
    files = {
        "person-m.png": person_m(),
        "person-f.png": person_f(),
        "place.png": place(),
        "church.png": church(),
    }
    wrote = []
    for folder in OUTS:
        for name, px in files.items():
            path = folder / name
            write_png(path, px)
            wrote.append(str(path))
    print("\n".join(wrote))


if __name__ == "__main__":
    main()

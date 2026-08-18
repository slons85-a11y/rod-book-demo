# One-off plate builder for art/maps. Not product runtime.
# Extent: 28E-56E, 50N-62N. Equirectangular: x=lon, y=-lat into 16:9.
from __future__ import print_function

import os
import math
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.abspath(__file__))
PAPER_SRC = r"C:\Users\Юрий\.cursor\projects\c-Users-Data\assets\map-backdrop-paper.png"
W, H = 1920, 1080
LON0, LON1 = 28.0, 56.0
LAT0, LAT1 = 50.0, 62.0

# Book tokens
PAPER = (243, 239, 230)
UMBER = (92, 86, 76)
LINE = (207, 197, 180)
WATER = (138, 148, 140)
WATER_DEEP = (120, 132, 126)
FOREST = (47, 93, 80)
STEPPE = (196, 184, 150)


def xy(lon, lat):
    x = (lon - LON0) / (LON1 - LON0) * W
    y = (LAT1 - lat) / (LAT1 - LAT0) * H
    return x, y


def xy_hi(lon, lat, scale):
    x, y = xy(lon, lat)
    return x * scale, y * scale


VOLGA = [
    (32.48, 57.25), (33.6, 56.98), (35.92, 56.86), (36.7, 56.95),
    (37.4, 57.25), (38.05, 57.78), (38.73, 58.05), (39.40, 57.82),
    (39.87, 57.63), (40.93, 57.77), (42.15, 57.40), (43.35, 56.78),
    (44.01, 56.33), (45.05, 56.18), (46.15, 56.14), (47.25, 56.13),
    (48.45, 55.96), (49.12, 55.79), (49.05, 55.25), (48.75, 54.72),
    (48.40, 54.31), (48.55, 53.92), (49.15, 53.58), (49.75, 53.42),
    (50.22, 53.32), (50.38, 53.18), (50.15, 53.10), (49.55, 53.12),
    (48.47, 53.16), (47.85, 52.55), (46.90, 51.98), (46.03, 51.53),
    (45.55, 50.72), (45.42, 50.08),
]

KAMA = [
    (55.95, 58.01), (55.20, 57.35), (54.40, 56.88), (53.80, 56.47),
    (52.40, 55.74), (51.15, 55.48), (50.36, 55.39),
]

OKA = [
    (36.26, 54.51), (37.15, 54.72), (37.85, 55.02), (38.77, 55.09),
    (39.74, 54.63), (40.95, 54.92), (42.04, 55.57), (43.15, 56.02),
    (44.01, 56.33),
]

DON = [
    (38.15, 53.95), (38.70, 52.85), (39.18, 51.67), (40.40, 50.85),
    (41.15, 50.08),
]

NEVA = [(29.85, 59.95), (30.32, 59.94), (31.15, 59.96)]

GULF = [
    (28.00, 60.32), (28.90, 60.28), (29.70, 60.12), (30.05, 59.98),
    (30.00, 59.86), (29.20, 59.84), (28.30, 59.88), (28.00, 59.96),
]

LADOGA = (31.50, 60.84, 1.45, 1.25)  # lon, lat, rx_deg, ry_deg
ONEGA = (35.40, 61.55, 1.05, 0.85)
ILMEN = (31.29, 58.27, 0.42, 0.24)

# faint gubernia washes (no labels): lon, lat, rx, ry
WASHES = [
    ("forest", 35.0, 60.4, 8.0, 2.2, 28),
    ("forest", 44.0, 60.2, 7.0, 2.0, 22),
    ("forest", 40.0, 57.5, 6.0, 2.4, 18),
    ("steppe", 43.0, 51.4, 9.0, 2.0, 32),
    ("steppe", 50.5, 51.8, 6.5, 1.8, 26),
    ("heart", 49.5, 53.6, 4.5, 2.2, 20),  # Volga heart, cream-green
]


def ellipse_box(lon, lat, rx, ry, scale=1):
    x, y = xy_hi(lon, lat, scale)
    rw = rx / (LON1 - LON0) * W * scale
    rh = ry / (LAT1 - LAT0) * H * scale
    return [x - rw, y - rh, x + rw, y + rh]


def chaikin(seq, rounds=2):
    pts = list(seq)
    for _ in range(rounds):
        nxt = [pts[0]]
        for i in range(len(pts) - 1):
            p, q = pts[i], pts[i + 1]
            nxt.append((0.75 * p[0] + 0.25 * q[0], 0.75 * p[1] + 0.25 * q[1]))
            nxt.append((0.25 * p[0] + 0.75 * q[0], 0.25 * p[1] + 0.75 * q[1]))
        nxt.append(pts[-1])
        pts = nxt
    return pts


def pts_hi(seq, scale):
    return [xy_hi(lon, lat, scale) for lon, lat in chaikin(seq, 2)]


def river_poly(seq, scale, half_w):
    p = pts_hi(seq, scale)
    if len(p) < 2:
        return []
    left, right = [], []
    n = len(p) - 1
    for i, (x, y) in enumerate(p):
        if i == 0:
            dx, dy = p[1][0] - x, p[1][1] - y
        elif i == n:
            dx, dy = x - p[i - 1][0], y - p[i - 1][1]
        else:
            dx, dy = p[i + 1][0] - p[i - 1][0], p[i + 1][1] - p[i - 1][1]
        L = math.hypot(dx, dy) or 1.0
        nx, ny = -dy / L, dx / L
        t = i / float(n)
        w = half_w
        if t > 0.55:
            w = half_w * (1.15 + 0.55 * min(1.0, (t - 0.55) / 0.25))
        left.append((x + nx * w, y + ny * w))
        right.append((x - nx * w, y - ny * w))
    return left + right[::-1]


def draw_poly(draw, seq, scale, fill, outline=None, width=1):
    p = pts_hi(seq, scale)
    if len(p) < 3:
        return
    draw.polygon(p, fill=fill, outline=outline)
    if outline and width > 1:
        draw.line(p + [p[0]], fill=outline, width=width, joint="curve")


def draw_river(draw, seq, scale, half_w):
    poly = river_poly(seq, scale, half_w)
    if len(poly) < 6:
        return
    draw.polygon(poly, fill=WATER_DEEP + (200,))
    draw.line(poly + [poly[0]], fill=UMBER + (110,), width=max(1, scale), joint="curve")


def render_png(path, paper_path, scale=2):
    tw, th = W * scale, H * scale
    cream = Image.new("RGB", (tw, th), PAPER)
    if os.path.isfile(paper_path):
        raw = Image.open(paper_path).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
        raw = raw.filter(ImageFilter.GaussianBlur(radius=1.1 * scale))
        paper = Image.blend(cream, raw, 0.55)
    else:
        paper = cream
    overlay = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay, "RGBA")

    for kind, lon, lat, rx, ry, a in WASHES:
        box = ellipse_box(lon, lat, rx, ry, scale)
        if kind == "forest":
            col = FOREST + (a,)
        elif kind == "steppe":
            col = STEPPE + (a,)
        else:
            col = FOREST + (a,)
        d.ellipse(box, fill=col)

    for lon, lat, rx, ry in (LADOGA, ONEGA, ILMEN):
        box = ellipse_box(lon, lat, rx, ry, scale)
        d.ellipse(box, fill=WATER + (120,))
        d.ellipse(box, outline=UMBER + (80,), width=max(1, scale))

    draw_poly(d, GULF, scale, WATER + (115,), UMBER + (70,), max(1, scale))

    # Caspian hint along south edge (outside true sea; stain only)
    box = ellipse_box(48.5, 50.15, 4.0, 0.55, scale)
    d.ellipse(box, fill=WATER + (40,))

    draw_river(d, DON, scale, 2.4 * scale)
    draw_river(d, OKA, scale, 3.2 * scale)
    draw_river(d, KAMA, scale, 4.0 * scale)
    draw_river(d, NEVA, scale, 2.6 * scale)
    draw_river(d, VOLGA, scale, 11.0 * scale)

    # thin engraving frame
    m = 18 * scale
    d.rectangle([m, m, tw - m, th - m], outline=LINE + (180,), width=max(2, scale))
    d.rectangle([m + 4 * scale, m + 4 * scale, tw - m - 4 * scale, th - m - 4 * scale],
                outline=UMBER + (70,), width=max(1, scale))

    out = paper.convert("RGBA")
    out = Image.alpha_composite(out, overlay).convert("RGB")
    if scale != 1:
        out = out.resize((W, H), Image.Resampling.LANCZOS)
    out.save(path, "PNG", optimize=True, compress_level=9)
    print("png", path, os.path.getsize(path), out.size)


def svg_path(seq):
    pts = chaikin(seq, 2)
    x, y = xy(*pts[0])
    parts = ["M %.2f,%.2f" % (x, y)]
    for lon, lat in pts[1:]:
        x, y = xy(lon, lat)
        parts.append("L %.2f,%.2f" % (x, y))
    return " ".join(parts)


def svg_ellipse(lon, lat, rx, ry):
    x, y = xy(lon, lat)
    rw = rx / (LON1 - LON0) * W
    rh = ry / (LAT1 - LAT0) * H
    return x, y, rw, rh


def render_svg(path):
    grid = []
    for lon in range(int(LON0), int(LON1) + 1):
        x, y0 = xy(lon, LAT1)
        _, y1 = xy(lon, LAT0)
        grid.append('<line x1="%.2f" y1="%.2f" x2="%.2f" y2="%.2f"/>' % (x, y0, x, y1))
    for lat in range(int(LAT0), int(LAT1) + 1):
        x0, y = xy(LON0, lat)
        x1, _ = xy(LON1, lat)
        grid.append('<line x1="%.2f" y1="%.2f" x2="%.2f" y2="%.2f"/>' % (x0, y, x1, y))

    lakes = []
    for lon, lat, rx, ry in (LADOGA, ONEGA, ILMEN):
        cx, cy, rw, rh = svg_ellipse(lon, lat, rx, ry)
        lakes.append(
            '<ellipse cx="%.2f" cy="%.2f" rx="%.2f" ry="%.2f"/>' % (cx, cy, rw, rh)
        )

    washes = []
    for kind, lon, lat, rx, ry, a in WASHES:
        cx, cy, rw, rh = svg_ellipse(lon, lat, rx, ry)
        fill = "#2f5d50" if kind != "steppe" else "#c4b896"
        opac = a / 255.0
        washes.append(
            '<ellipse cx="%.2f" cy="%.2f" rx="%.2f" ry="%.2f" fill="%s" fill-opacity="%.3f"/>'
            % (cx, cy, rw, rh, fill, opac)
        )

    svg = '''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d">
  <metadata>
    map-backdrop-eu-ru-19c
    extent WGS84: lon %s–%s E, lat %s–%s N
    projection: equirectangular x=lon, y=-lat, mapped to viewBox
    no toponyms; pins supplied by the book UI
  </metadata>
  <rect width="100%%" height="100%%" fill="#f3efe6"/>
  <g id="washes" pointer-events="none">
    %s
  </g>
  <g id="hydro" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <g fill="#8a948c" fill-opacity="0.55" stroke="#5c564c" stroke-opacity="0.35" stroke-width="1">
      %s
      <polygon points="%s"/>
    </g>
    <path d="%s" stroke="#5c564c" stroke-width="4.0" stroke-opacity="0.45"/>
    <path d="%s" stroke="#788278" stroke-width="2.4"/>
    <path d="%s" stroke="#5c564c" stroke-width="3.2" stroke-opacity="0.5"/>
    <path d="%s" stroke="#788278" stroke-width="2.0"/>
    <path d="%s" stroke="#5c564c" stroke-width="3.6" stroke-opacity="0.5"/>
    <path d="%s" stroke="#788278" stroke-width="2.3"/>
    <path d="%s" stroke="#5c564c" stroke-width="2.8" stroke-opacity="0.45"/>
    <path d="%s" stroke="#788278" stroke-width="1.7"/>
    <path d="%s" stroke="#5c564c" stroke-width="14.0" stroke-opacity="0.42"/>
    <path d="%s" stroke="#6f7a72" stroke-width="9.5"/>
  </g>
  <g id="frame" fill="none">
    <rect x="18" y="18" width="%d" height="%d" stroke="#cfc5b4" stroke-width="2"/>
    <rect x="26" y="26" width="%d" height="%d" stroke="#5c564c" stroke-opacity="0.28" stroke-width="1"/>
  </g>
  <g id="geo-grid" display="none" stroke="#888" stroke-width="0.5" stroke-dasharray="2 4">
    %s
  </g>
</svg>
''' % (
        W, H, W, H,
        LON0, LON1, LAT0, LAT1,
        "\n    ".join(washes),
        "\n      ".join(lakes),
        " ".join("%.2f,%.2f" % xy(lon, lat) for lon, lat in GULF),
        svg_path(DON), svg_path(DON),
        svg_path(OKA), svg_path(OKA),
        svg_path(KAMA), svg_path(KAMA),
        svg_path(NEVA), svg_path(NEVA),
        svg_path(VOLGA), svg_path(VOLGA),
        W - 36, H - 36,
        W - 52, H - 52,
        "\n    ".join(grid),
    )
    with open(path, "w", encoding="utf-8") as f:
        f.write(svg)
    print("svg", path, os.path.getsize(path))


def main():
    dest = os.path.abspath(os.path.join(ROOT, "..", "map"))
    os.makedirs(dest, exist_ok=True)
    svg_path_out = os.path.join(dest, "map-backdrop-eu-ru-19c.svg")
    png_path_out = os.path.join(dest, "map-backdrop-eu-ru-19c.png")
    render_svg(svg_path_out)
    render_png(png_path_out, PAPER_SRC, scale=2)


if __name__ == "__main__":
    main()

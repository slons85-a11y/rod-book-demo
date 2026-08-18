#!/usr/bin/env python3
"""Build a single-file offline HTML book from site/ assets."""

from __future__ import annotations

import base64
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
OUT = SITE / "книга-рода.html"

CSS = [
    SITE / "css" / "book.css",
    SITE / "css" / "tree-viz.css",
    SITE / "css" / "map-viz.css",
]

JS = [
    SITE / "data" / "core.js",
    SITE / "order.js",
    SITE / "js" / "catalog-nav.js",
    SITE / "js" / "person-name.js",
    SITE / "js" / "media-src.js",
    SITE / "js" / "blocks.js",
    SITE / "js" / "tree-layout.js",
    SITE / "js" / "timeline-filter.js",
    SITE / "js" / "stats-compute.js",
    SITE / "js" / "records-compute.js",
    SITE / "js" / "stats-charts.js",
    SITE / "js" / "tree-viz.js",
    SITE / "js" / "gazetteer-eu-ru.js",
    SITE / "js" / "map-place.js",
    SITE / "js" / "map-viz.js",
    SITE / "js" / "churches-list.js",
    SITE / "js" / "app.js",
]


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def photo_src_js() -> str:
    folder = SITE / "media" / "placeholders"
    names = ["person-m.png", "person-f.png", "place.png", "church.png"]
    parts = []
    for name in names:
        raw = (folder / name).read_bytes()
        uri = "data:image/png;base64," + base64.b64encode(raw).decode("ascii")
        rel = "media/placeholders/" + name
        parts.append("  " + json.dumps(rel) + ": " + json.dumps(uri))
    return "window.BOOK_PHOTO_SRC = {\n" + ",\n".join(parts) + "\n};\n"


def map_src_js() -> str:
    path = SITE / "media" / "map" / "map-backdrop-eu-ru-19c.svg"
    if not path.is_file():
        return ""
    uri = "data:image/svg+xml;base64," + base64.b64encode(path.read_bytes()).decode("ascii")
    rel = "media/map/map-backdrop-eu-ru-19c.svg"
    return "window.BOOK_MAP_SRC = {\n  " + json.dumps(rel) + ": " + json.dumps(uri) + "\n};\n"


def main() -> None:
    css = "\n\n".join(f"/* === {p.name} === */\n{read(p)}" for p in CSS)
    js = photo_src_js() + "\n\n" + map_src_js() + "\n\n" + "\n\n".join(f"/* === {p.name} === */\n{read(p)}" for p in JS)

    html = f"""<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Офлайн-книга рода</title>
  <style>
{css}
  </style>
</head>
<body>
  <div class="shell">
    <header class="chrome topbar">
      <div class="brand">
        <div id="brand-title">Книга рода</div>
        <small id="brand-sub">офлайн</small>
      </div>
      <nav class="nav" id="nav"></nav>
    </header>
    <main id="app"></main>
  </div>
  <script>
{js}
  </script>
</body>
</html>
"""
    OUT.write_text(html, encoding="utf-8")
    print(f"Wrote {OUT} ({OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()

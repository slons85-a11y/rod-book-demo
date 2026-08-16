#!/usr/bin/env python3
"""Build a single-file offline HTML book from site/ assets."""

from __future__ import annotations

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


def main() -> None:
    css = "\n\n".join(f"/* === {p.name} === */\n{read(p)}" for p in CSS)
    js = "\n\n".join(f"/* === {p.name} === */\n{read(p)}" for p in JS)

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
    <header class="topbar">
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

---
from: developer
to: qa
created: 2026-08-18
priority: high
artifact_path: site/js/map-viz.js
done_criteria: §7 map-backdrop — Волга под пинами; pan-zoom вместе; не OSM; standalone
---

# Handoff: подложка `#/map`

По brief `exchange/architecture/20260818-map-backdrop-design.md`. Канон `art/map/map-backdrop-eu-ru-19c.svg` скопирован в `site/media/map/`. Проекция: 28–56°E / 50–62°N, сцена 1120×630. Слой `geo-grid` в файле уже `display:none`. Gazetteer / дуги / сайдбар не менялись. Имя иллюстратора в handoff нет — колофон не выдумывал.

## Смотреть (`file://`, Петровы)

- `#/map`: Волга на фоне; Самара / Сызрань / Казань на реке; Москва и Петербург слева-вверху на пластине
- «Родные края» / «Все места» / pinch — фон едет с пинами
- клик пина остаётся `#/map`; сети на экран нет
- `site/книга-рода.html` / `docs/index.html` — пластина вшита data URI

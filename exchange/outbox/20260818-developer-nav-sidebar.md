---
from: developer
to: qa
created: 2026-08-18
priority: high
artifact_path: site/css/book.css
done_criteria: §9 nav-sidebar — слева sticky ≥720px; сверху ≤720px без бургера; standalone = index.html
---

# Handoff: меню слева

По brief `exchange/architecture/20260818-nav-sidebar-design.md`. Обложка, круги списков, family-title / whoLink не откатывались. `buildNav` по смыслу тот же.

Разметка: `header.chrome.topbar` + `nav#nav` в `site/index.html` и `tools/build_standalone.py`. ≥721px: сетка `13rem + 1fr`, колонка `position: sticky`. `overflow-x` с `html, body` снят (ломал sticky), клип у `main`.

## Смотреть (`file://`)

- монитор: `#/people` и лента — пункты слева, скролл списка меню на месте, `active` виден
- `#/` — нет второго текстового nav
- 320px: нет узкого сайдбара; пункты сверху с переносом
- `#/tree` / `#/map` в правой колонке
- `site/книга-рода.html` / `docs/index.html`

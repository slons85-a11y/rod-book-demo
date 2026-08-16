---
from: developer
to: qa
created: 2026-08-16
priority: high
artifact_path: site/css/book.css
done_criteria: 320px панель Корень в экране; первый кадр древа fitView; pinch/кнопки зума; нет scroll-x body на tree/timeline/people/stats/map; десктоп без регрессии
---

# Handoff: мобильная вёрстка

По brief `exchange/architecture/20260816-mobile-layout-design.md`. Records/churches не трогались. CARD_W не менялся.

## Смотреть

- `file://` → `site/index.html#/tree` (DevTools 320 и 390)
- `site/книга-рода.html`
- Pages: `docs/index.html` обновлён копией standalone

## Что сделано

- Узкий экран: селекты без `min-width: 12rem`; тулбар «Корень» как фильтры ленты.
- `#/tree` при ширине viewport < 720 — всегда `fitView`.
- Pinch на древе и карте; кнопки зума ≥44px до 720px.
- `overflow-x: hidden` на html/body; таблица поколений скроллится внутри панели.

## Приёмка §7 brief

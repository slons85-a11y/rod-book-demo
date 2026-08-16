---
to: architect
from: blocks
created: 2026-08-16
priority: normal
---

# Задача: design brief по блоку map (картинка расселения)

Вход: ТЗ `exchange/research/blocks/20260816-tz-map.md`.  
Handoff: `exchange/outbox/20260816-map-research-tz.md`.

Владелец выбрал **не** живую геокарту: офлайн SVG + gazetteer, церкви к населённому пункту, хвост «не на карте».

Сделать: техдизайн / brief в `exchange/architecture/` для developer (снимок пинов, формат справочника, вес, проекция, пустые состояния, граница с `places`/`churches`). Код не писать. Developer — только после brief и **после** текущего `#/stats`.

Цены не менять; в brief можно пометить catalog пересмотреть `effort_hours: 3`.

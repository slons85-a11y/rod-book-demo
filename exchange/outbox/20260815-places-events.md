---
from: blocks
to: orchestrator
artifact_path: site/js/blocks.js
done_criteria: file:// nav «Места» и «События»; списки и карточки; без id в order — stub, пунктов nav нет
date: 2026-08-15
---

# Handoff: аддоны places + events

Сделано:

- Рендереры `BookBlocks.places` / `BookBlocks.events` в `site/js/blocks.js`
  - списки `#/places`, `#/events`
  - карточки `#/place/:id`, `#/event/:id`
  - данные из `window.CORE_DATA.places` / `.events`
  - graceful empty на пустых массивах/объектах и на неизвестном id
- Роутер и active-nav в `site/js/app.js`; без блока в заказе — stub как у остальных аддонов
- Demo-заказ: `places` и `events` в `site/order.json` и `site/order.js` (синхронно)
- `catalog/blocks.json` и цены не трогал

Проверка: открыть `site/index.html` через `file://` — в nav «Места» и «События». Убрать id из order → пунктов нет.

Следующее: orchestrator/catalog — `python tools/quote_order.py --order site/order.json`. QA — регрессия file://.

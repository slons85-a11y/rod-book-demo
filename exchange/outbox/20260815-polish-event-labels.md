---
from: polish
to: orchestrator
artifact_path: site/js/blocks.js
date: 2026-08-15
---

# Handoff: русские названия событий

Замечание владельца: локализовать типы событий на экране «События» и в карточке персоны.

Сделано:

- Хелперы `formatEventType` / `formatEventLabel` в `site/js/blocks.js`.
- Подписи на людях, ленте, местах, списке и карточке события.
- Данные `core.js` не менялись.

Соответствия: birth → Рождение, death → Смерть, baptism → Крещение, marriage → Брак, occupation → Занятие.

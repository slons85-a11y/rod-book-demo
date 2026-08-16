---
from: polish
to: orchestrator
artifact_path: site/js/blocks.js
date: 2026-08-15
---

# Handoff: русские даты в UI

Замечание владельца: «Даты должны быть на русском».

Сделано:

- Хелпер `formatDate` в `site/js/blocks.js` (экспорт `BookBlockUtils`).
- Подключён во всех местах показа дат: люди, персона, древо, лента, семьи, места, события.
- Источник GEDCOM/`core.js` не менялся.

Пример: `18 DEC 1891` → `18 декабря 1891`.

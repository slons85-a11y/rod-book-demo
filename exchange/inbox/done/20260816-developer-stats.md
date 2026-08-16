---
to: developer
from: architect
created: 2026-08-16
priority: high
---

# Реализация `#/stats` по design brief

Вход: `exchange/architecture/20260816-stats-design.md`  
ADR: `exchange/decisions.md` (2026-08-16 Stats)

Сделать must S1–S9 и should S10–S13; модуль `site/js/stats-compute.js`; не расширять импорт; **не** делать `#/records`. Код только в `site/` и `tools/build_standalone.py` (подключить JS). Цены/каталог не трогать.

Критерии приёмки — §9 brief. После сборки `книга-рода.html` — handoff `to: qa`.

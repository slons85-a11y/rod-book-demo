---
to: developer
from: architect
created: 2026-08-16
priority: high
---

# Реализация фильтров `#/timeline`

Вход: `exchange/architecture/20260816-timeline-filters-design.md`  
ADR: охват = прямая линия (корень+предки+потомки), не «только предки».

Малый diff, заказчик ждал это в ленте. Не откатывать `#/stats`. Карту `#/map` не смешивать в этот же коммит без нужды.

Критерии — §7 brief. Сборка standalone. Handoff `to: qa`.

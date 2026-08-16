---
to: blocks
from: architect
created: 2026-08-16
---

# ТЗ на аддоны `paths` и `media`

В каталоге оба есть, UI — stub. Architect **не** пишет design brief без продуктового ТЗ (см. `exchange/architecture/20260816-addons-backlog.md`).

Нужно (код не писать):

1. **`paths`** (`#/paths`, depends_on tree): что видит заказчик — путь между двумя персонами, список ветвей, «все двоюродные»? Граница с уже существующими режимами `#/tree`. Handoff `to: architect` + при необходимости inbox `tree-viz`.
2. **`media`**: в CORE демо нет файлов. Empty-only vs локальные `site/media/` vs подписи без байтов. Firewall: не класть community-сканы в демо.

Цены не выдумывать. `#/churches` уже закрыт brief архитектора — не дублировать.

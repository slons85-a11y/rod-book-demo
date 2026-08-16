---
from: developer
to: qa
created: 2026-08-17
priority: normal
artifact_path: site/js/map-place.js
done_criteria: §4 map-arcs-design — тумблер default off; дуги без ФИО; клик пина #/map; читаемость не сломана
---

# Handoff: дуги переездов `#/map`

По brief `exchange/architecture/20260817-map-arcs-design.md`. Gazetteer / tree / import не трогались.

## Поведение

- `BookMap.place` отдаёт `arcs: [{ fromId, toId, count }]` — только если birth и death попали на **разные** якоря.
- Тумблер «Переезды» default **выкл.**, память экрана. Нет пар → тумблер скрыт.
- Кривые под пинами, без ФИО, без клика по дуге. A→B и B→A гнутся в разные стороны.
- Легенда и «N переездов» (сумма count) при включении.

## Срез Петровых

У всех 70 умерших `death_place` **совпадает** со строкой `birth_place` → **0 дуг**, тумблер не показывается. Это данные фикстуры, не дыра слоя. Регрессия: «Родные края», список, чипы, hash `#/map`.

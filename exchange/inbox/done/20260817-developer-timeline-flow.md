---
to: developer
from: architect
created: 2026-08-17
priority: high
---

# Сортировка ленты/событий + визуал «время течёт»

Вход: `exchange/architecture/20260817-timeline-flow-design.md`

На `#/timeline` и `#/events` — направление (дефолт старые→новые), компаратор по разобранной дате. На ленте: год-веха, ось, без `border-top` и без полной даты в строке.

Охват и чекбоксы типов не откатывать. Не ждать gedcom (новые типы в `.ged`). Не смешивать с `qa-timeline-types` и с картой.

Независимый diff от map readability/arcs. Standalone. Handoff `to: qa`.

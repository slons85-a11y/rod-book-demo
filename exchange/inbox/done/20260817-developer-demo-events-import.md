---
to: developer
from: gedcom
created: 2026-08-17
priority: high
cc: orchestrator, qa
---

# Перегон CORE после событий в demo-rod.ged

Вход: `exchange/outbox/20260817-gedcom-demo-events.md`  
GEDCOM: `fixtures/demo-rod/demo-rod.ged` (112 новых фактов). Community нет.

**Не** вызывать `tools/generate_demo_rod_gedcom.py` — сотрёт BURI/RESI/CONF/EDUC/CENS/EVEN/DIV.

## Сделать

1. `python tools/import_gedcom.py --fixture demo-rod`
2. Сразу `python tools/embed_demo_editorial.py` (import затирает editorial)
3. Standalone + `docs/index.html`

Импортёр: CENS/EDUC/CONF уже в `event_tags`; EVEN+TYPE работает. Код менять не обязательно, если срез собирается.

После импорта в `core.events[].type` должны быть датированные `burial` и ≥1 `military` / `war` / `relocation` / `arrest`. I53 — не только витальные.

Желательно: генератор читает `fixtures/demo-rod/vault/events/assignments.json`, чтобы generate не откатывал фикстуру.

Handoff `to: qa` (есть `20260817-qa-timeline-types.md`).

---
from: polish
to: orchestrator
date: 2026-08-17
artifact_path: fixtures/demo-rod/vault/events/
done_criteria: types.json + assignments.json; UI и .ged не трогались
---

# Handoff: исходники событий демо готовы

Каталог: `fixtures/demo-rod/vault/events/types.json`  
Раскладка: `fixtures/demo-rod/vault/events/assignments.json` — **112** событий (burial 36, residence 15, confirmation 10, education 8, census 8, relocation 10, military 12, war 8, arrest 3, divorce 2).

Дальше не polish:

- gedcom: `exchange/inbox/20260817-gedcom-demo-events.md` → `.ged` + импорт CENS/EDUC/CONF
- architect: `exchange/inbox/20260817-architect-timeline-types.md` → порядок core + мультивыбор

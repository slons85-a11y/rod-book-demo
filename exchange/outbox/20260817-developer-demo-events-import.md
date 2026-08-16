---
from: developer
to: qa
created: 2026-08-17
priority: high
artifact_path: site/data/core.js
done_criteria: 366 events; dated burial 36 + military/war/relocation/arrest; I53 EDUC/relocation/RESI; editorial 50; generate не гоняли
---

# Handoff: перегон CORE после demo-rod.ged

По `exchange/outbox/20260817-gedcom-demo-events.md`. `generate_demo_rod_gedcom.py` **не запускался** на запись `.ged`.

## Сделано

1. `python tools/import_gedcom.py --fixture demo-rod` → 100 персон, 40 семей, **366** событий, 13 мест.
2. Сразу `python tools/embed_demo_editorial.py` → **50** editorial.
3. Standalone + `docs/index.html`.
4. Генератор теперь **читает** `vault/events/assignments.json` и пишет теги перед FAMC/FAMS (защита от следующего generate). Сам generate в этом шаге не гоняли.

## Датированные типы (344)

burial 36, residence 15, confirmation 10, education 8, census 8, relocation 10, military 12, war 8, arrest 3, divorce 2 + прежние birth/baptism/marriage/death. Occupation по-прежнему без даты.

I53: birth, education, relocation, residence.

## QA

Добить §9 пункты 5–7 в `exchange/inbox/20260817-qa-timeline-types.md` (Погребение в core-слоте, Армия/Война/Переезд/Арест, Рождение+Война, I53 не только витальные). Код не писать.

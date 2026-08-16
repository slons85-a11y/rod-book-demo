---
from: gedcom
to: orchestrator
artifact_path: fixtures/demo-rod/
done_criteria: кириллический GEDCOM ~100, сайт на demo-rod
date: 2026-08-15
---

# Handoff: демо-фикстура «Род Петровых»

- `python tools/generate_demo_rod_gedcom.py` → `fixtures/demo-rod/demo-rod.ged`
- `python tools/import_gedcom.py --fixture demo-rod` → 100 персон, 40 семей, корень `I53` (Пётр Петрович Петров)
- `site/order.json` / `order.js` → `demo-rod-proto`
- Quote текущего набора блоков: 58 000 ₽

Kennedy больше не в demo-заказе.

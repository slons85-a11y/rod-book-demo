---
from: orchestrator
to: all
artifact_path: site/index.html
done_criteria: base+tree+timeline+families+stats на Kennedy; quote 48000; exchange заполнен
date: 2026-08-15
---

# Handoff: первый спринт прототипа

Сделано:

- AGENTS.md + rules + exchange/contracts
- catalog/blocks.json, presets.json, tools/quote_order.py
- fixtures/kennedy (GEDCOM + config max 100)
- tools/import_gedcom.py → data/kennedy/core.json + site/data/core.js
- site shell + blocks tree/timeline/families/stats
- demo order + QA checklist

Следующие задачи (inbox): places, events, records, map stubs; синхронизатор order.json → order.js.

---
from: architect
to: developer
artifact_path: exchange/architecture/20260816-stats-design.md
done_criteria: `#/stats` паспорт S1–S9 плюс S10–S13 по brief; BookStats на клиенте; без чемпионов и без UI records; file:// Петровы; standalone собран; критерии §9 brief
date: 2026-08-16
notes: inbox 20260816-developer-stats.md; catalog — переоценка часов 20260816-catalog-stats-effort.md; qa после кода
---

# Handoff: design brief блока «Статистика»

ТЗ stats принято. Код не писался.

## Артефакты

- Техдизайн / brief: `exchange/architecture/20260816-stats-design.md`
- ADR: `exchange/decisions.md` (Stats: слой, records, фамилии, даты)
- Задача developer: `exchange/inbox/20260816-developer-stats.md`
- Задача catalog (часы, не цена): `exchange/inbox/20260816-catalog-stats-effort.md`

## Сжато для developer

Клиентский `BookStats.compute`, рендер в `BookBlocks.stats`. Импорт не трогать. `#/records` не делать. Петров/Петрова склеить. Нет смерти ≠ жив.

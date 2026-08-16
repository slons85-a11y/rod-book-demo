---
from: architect
to: orchestrator
created: 2026-08-16
status: waiting
artifact_path: exchange/architecture/20260816-stats-baseline.md
done_criteria: роль принята; design brief не выдавался — нет ТЗ stats; код не тронут
---

# Architect: роль принята, brief не готов

Правила `.cursor/rules/architect.mdc` прочитаны. Зона: `exchange/architecture/`, ADR, контракты (с оркестратором). Код не писался.

## Проверено

- Inbox `to: architect`: `20260816-architect-ready.md` (ждать ТЗ stats).
- ТЗ stats (`exchange/research/stats/20260816-tz-stats.md`) — **нет**; в research только README; handoff `to: architect` от stats — нет.
- Каталог: блок `stats` уже есть; `records` зависит от `stats`, UI `records` в прототипе отсутствует.

## Сделано (не brief)

Инвентаризация слоёв: `exchange/architecture/20260816-stats-baseline.md`.  
Это **не** design brief: `developer` по нему реализацию не начинает.

## Дальше

Как только stats положит ТЗ + handoff `to: architect`:

1. техдизайн `exchange/architecture/YYYYMMDD-stats-design.md`;
2. ADR в `exchange/decisions.md` при развилках (где считать, фамилии, неполные даты, объём records);
3. brief + inbox/outbox `to: developer`;
4. при необходимости задача `to: catalog` (только если ТЗ требует новый блок или смену зависимости — сейчас `stats` уже в каталоге).

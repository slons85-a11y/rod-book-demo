# Inbox → map: принять зону и план следующих итераций

```yaml
to: map
from: orchestrator
date: 2026-08-16
priority: normal
```

## Задача

Роль **`map`** заведена. MVP `#/map` (схема + gazetteer) уже спроектирован и в основном в коде.

1. Прочитай baseline: `exchange/research/blocks/20260816-tz-map.md`, `exchange/architecture/20260816-map-design.md`, ADR в `decisions.md`, rule `.cursor/rules/map.mdc`.
2. Сверь с живым `#/map` в `site/` (только чтение) и QA/inbox по map, если есть.
3. Напиши в `exchange/research/map/`:
   - короткий **survey** текущего состояния (что есть / чего нет vs ТЗ);
   - **бэклог итераций** (should/could из brief: дуги, фильтры, gazetteer, печать…) с приоритетом для владельца.
4. Если готова конкретная следующая фича — отдельное **ТЗ** `YYYYMMDD-tz-*.md` и handoff `to: architect`. Иначе outbox: «зона принята, ждём приоритет владельца» + ссылка на бэклог.

## Не делать

Код, цены, живой геокодер без ADR, community → gazetteer.

## Done when

- Файлы в `exchange/research/map/`
- `exchange/outbox/20260816-map-zone-bootstrap.md`
- Этот inbox → `inbox/done/`

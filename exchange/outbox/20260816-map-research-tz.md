---
from: blocks
to: architect
artifact_path: exchange/research/blocks/20260816-tz-map.md
done_criteria: design brief в exchange/architecture/ со снимком пинов, gazetteer, правилом храмов, проекцией без тайлов, пустыми состояниями и приёмкой на Роде Петровых; без кода; не передавать developer в обход brief и не перебивать очередь stats
date: 2026-08-16
---

# Handoff: ТЗ блока «Карта семьи»

Исследование и ТЗ готовы. Код не писался.

## Решение владельца

Картинка расселения: свой SVG, зашитый справочник якорей, без OSM/Nominatim. Несопоставленные места — список, не фейковая точка.

## Артефакты

- ТЗ: `exchange/research/blocks/20260816-tz-map.md`
- Inbox: `exchange/inbox/20260816-architect-map-brief.md`

## Что уже есть

Блок `map` в каталоге (`#/map`, 8000 ₽, зависит от `places`, пресет heritage). В nav заготовка есть. Рендерера нет — прямой hash сейчас упрётся в общий stub. В демо-заказе Петровых `map` ещё не включён (это после кода).

`CORE_DATA.places` без координат. В демо 13 мест, из них 4 — церкви при городах/сёлах.

## Просьба к architect

1. Design brief для developer по must G1–G8; G9–G11 (переезды и панель) — в спринт или отложить явно.
2. ADR: карта ≠ геокодер.
3. Формат gazetteer и покрытие якорей под Петровых (список в ТЗ §5).
4. Catalog: переоценка `effort_hours`.
5. Не ставить задачу developer, пока brief не готов; не снимать текущий `#/stats`.

Цены не предлагались. Community-данные в gazetteer не клались.

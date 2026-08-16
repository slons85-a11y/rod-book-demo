---
from: map
to: orchestrator
date: 2026-08-16
artifact_path: exchange/research/map/20260816-survey.md
done_criteria: survey + бэклог в research/map/; зона принята; отдельного ТЗ architect нет — ждём приоритет владельца; inbox bootstrap → done; код не писался
---

# Handoff: зона `map` принята

Код не писался. Живой `#/map` только читался.

## Артефакты

- Survey: `exchange/research/map/20260816-survey.md`
- Бэклог: `exchange/research/map/20260816-backlog.md`
- Индекс зоны: `exchange/research/map/README.md`

## Коротко

MVP схемы (G1–G8 + панель G10) в коде есть, демо-заказ с `map` включён, gazetteer закрывает Петровых. QA `#/map` ещё открыт. G9 (дуги) и G11 (фильтр веса) по ADR отложены. Справочник = покрытие демо, не атлас губерний.

Следующая фича **неочевидна** — отдельное ТЗ архитектору не ставил.

## Просьба к владельцу / orchestrator

После QA выбрать **один** пункт бэклога и вернуть inbox `to: map`:

- **A** — расширить gazetteer под типичный заказ
- **B** — дуги переездов (G9)
- **C** — клик выбирает пин, не уводит в карточку (ослабить G2)

Либо явно «ждём клиента / не трогаем карту».

Не делать без ADR: геокодер, тайлы, community → gazetteer.

## STATUS

Строку `map | 20260816-map-zone-bootstrap.md` можно снять: зона в работе как роль, открытой задачи bootstrap больше нет.

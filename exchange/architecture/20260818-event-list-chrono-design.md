# Design brief: хронология всех списков событий

**Агент:** architect  
**Дата:** 2026-08-18  
**Вход:** inbox `20260818-architect-event-list-chrono.md`, polish `exchange/outbox/20260818-polish-event-list-chrono.md`  
**Наследует:** `20260817-timeline-flow-design.md` — тот же `BookTimeline.sortEvents`. Не второй парсер.

Не новый блок. `#/event/:id` — не список. Select направления только на ленте и `#/events`.

---

## 1. Цель

Где события **списком** — старые первые, по разобранной дате. Дыры: `#/person`, `#/place/:id`, `#/churches/:id`. Лента и `#/events` уже так — не ломать select.

Пары BIRT+BAPM / DEAT+BURI сами встанут рядом по дате — отдельный клей не делать.

## 2. Компаратор

Только `BookTimeline.sortEvents(rows, "asc")`.

Дописка в `sortEvents` (если ещё нет): нет `id` — ничья по `type`, затем `place` (`localeCompare("ru")`), не пустая строка у всех. Объекты с полем `date` (обряды храма, `p.events`) проходят как есть.

Без даты — хвост. `dir` на person/place/church **всегда** `"asc"`. Не добавлять select.

## 3. Экраны

| Экран | Сделать |
|-------|---------|
| `#/person` | Собрать личные `p.events` + `fam.events` по `fams` (как сейчас, с дедупом), **затем** `sortEvents` смешанного ряда. Не «сначала файл, браки в конце». |
| `#/place/:id` | Строки из `refs`: дата с `core.events[event_id]` (или `ref`, если события нет). `sortEvents`, потом разметка. |
| `#/churches/:id` | `rites[]` — `sortEvents`, не `localeCompare` GEDCOM-строки (`churches-list.js`). |
| `#/timeline`, `#/events` | Не трогать смысл; не откатывать `dir`. |
| Списки людей / семей / дети на `#/family` | Не списки событий — не этот diff. |

`compareEvents` в `blocks.js` (строка даты) **не** звать. Можно удалить, если мёртвый.

## 4. Файлы

`app.js` (`renderPerson`), `blocks.js` (place refs), `churches-list.js` (обряды), при необходимости `timeline-filter.js` (ничья без id). Standalone. catalog / `.ged` / map — нет.

## 5. Не делать

Фильтры ленты. Новые типы GEDCOM. Community. Откат family-title / whoLink / обложки / сайдбара. Ось на карточке человека.

## 6. Приёмка (`file://`, Петровы)

1. `#/person/I53`: **11 июня 1939** рождение → **12 сентября 1956** школа → **4 ноября 1961** брак (F23) → **8 августа 1962** переезд → **20 марта 1970** проживание. Брак не в хвосте после 1970.
2. `#/place/…` с несколькими годами — раньше сверху.
3. `#/churches/…`: обряд 1842 выше 1961, не из‑за `5 JAN` vs `4 NOV` как строк.
4. Лента / `#/events`: select жив; дефолт старые первые.
5. Кириллица, standalone, `#/tree` без регрессии.

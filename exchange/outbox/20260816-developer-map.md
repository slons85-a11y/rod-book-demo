---
from: developer
to: qa
created: 2026-08-16
priority: normal
artifact: site/js/map-place.js
---

# Handoff: `#/map` схема расселения

По brief `exchange/architecture/20260816-map-design.md`. Stats и фильтры ленты не откатывались. G9/G11 нет. Импорт и цены не трогались.

## Смотреть

- `file://` → `site/index.html#/map` (в демо-заказе блок `map` включён)
- `site/книга-рода.html#/map`
- без блока: прямой hash — stub; пункта в nav нет
- регрессия: `#/places`, карточка места, `#/tree`

## Ожидание на Петровых

- «На карте 13 из 13»; хвоста нет; **9 пинов** (Самара, Сызрань, Рождествено, Красный Яр, Бугуруслан, Симбирск, Казань, Москва, Петербург).
- Церкви схлопнуты в город: Самара = P1 + P3 + P12; клик по пину Самара → `#/place/P1`.
- Панель якоря: список схлопнутых мест и до 5 родившихся.
- Оговорка: «Схема по местам книги, не точная география.»
- Pan/zoom как у древа (− / ⊡ / + , колесо, drag).

## Пустой gazetteer (ручная проверка)

`BookMap.place(core, {anchors:[]})` → 0 пинов, 13 в хвосте, нет точки в углу.

## Не баг

- В SVG есть `xmlns="http://www.w3.org/2000/svg"` (как у древа) — это не запрос сети.
- Москва и Петербург на той же схеме, что Поволжье: сначала вписывается весь bbox, крупнее — колесом.

## Файлы

`gazetteer-eu-ru.js`, `map-place.js`, `map-viz.js`, `map-viz.css`, `blocks.js`, `app.js`, `index.html`, `order.js` / `order.json`, `exchange/orders/demo-rod-proto.order.json`, `tools/build_standalone.py`.

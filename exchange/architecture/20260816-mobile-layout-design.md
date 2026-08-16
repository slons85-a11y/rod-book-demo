# Design brief: мобильная вёрстка прототипа

**Агент:** architect  
**Дата:** 2026-08-16  
**Вход:** inbox `20260816-architect-mobile-layout.md` (polish), жалоба владельца на iPhone / Pages  
**Кому:** `developer`  
**Приоритет:** **высокий** (живой просмотр на телефоне). Не ждать records/churches. Map уже сдан.

Код architect не пишет. Новый блок каталога не нужен.

ADR: `exchange/decisions.md` → «2026-08-16 — Узкий экран: fitView и сжимаемые контролы».

---

## 1. Цель

На ширине **320px** (iPhone SE) и **390px** ни одна рамка `.panel` не вылезает за экран; на `#/tree` первый кадр — **обзор схемы** (карточки визуально меньше 190px за счёт камеры, не пересчёта layout). Масштаб без мыши.

Десктоп ≥900px: без регрессии (в т.ч. старт древа от фокуса на широкой схеме). Печать древа не ломать.

## 2. Решения

| Тема | Решение |
|------|---------|
| Карточки 190px | **Не** менять `CARD_W`/`CARD_H` в `tree-layout.js`. Мельче = меньший `view.k` после `fitView`. |
| Первый кадр узко | Если `viewport.clientWidth < 720`: **всегда** `fitView`, ветка `tooWide → k = 1` на корне **выкл.** Шире 720: как сейчас (фокус, ADR древа). |
| Pinch | Must. `touch-action: none` оставить. Два касания → масштаб вокруг середины; одно — pan как сейчас. Кнопки − / ⊡ / + уже есть — на узкой ширине **не меньше ~44px** сторона. |
| Общий модуль камеры | Не обязателен. Pinch вписать в `bindPanZoom` древа и карты (логика одна). Вынос `svg-camera.js` — только если копипаста мешает. |
| Брейкпоинт CSS | **720px**, как у `.stats-split`. |
| `overflow-x` на `html, body` | Страховка `hidden`/`clip`, **не** вместо сжатия селектов. |
| Layout hourglass | Не трогать. |

## 3. CSS (must)

`site/css/book.css`:

1. Глобально: `html, body { overflow-x: hidden; }` (или `clip`). `.shell`, `.panel { max-width: 100%; box-sizing: border-box; }`.
2. `input[type="search"], input[type="text"], select`: **убрать жёсткий `min-width: 12rem`**. Заменить на `min-width: 0; max-width: 100%; width: 100%; box-sizing: border-box` внутри тулбаров / колоночных label. На десктопе поле поиска может остаться разумной шириной (`max-width: 24rem` у поиска людей), но не раздувать панель.
3. `.toolbar-filters select`: убрать `min-width: 10rem`.
4. Тулбар «Корень»: как фильтры ленты — `label` столбиком (`flex-direction: column`), селект на 100% ширины родителя. Класс: переиспользовать `.toolbar-filters` на блоке корня в `blocks.js`.
5. `@media (max-width: 720px)`:
   - `.timeline-item { grid-template-columns: 1fr; }` (дата строкой над событием).
   - `.tree-level { margin-left: 0.35rem; padding-left: 0.4rem; }` (не уезжать вправо на 5 колен).
   - `.stats-table`: обернуть в контейнер с `overflow-x: auto` **внутри** панели (скролл таблицы ≠ скролл `body`).
   - `.tree-viz-btn` / кнопки зума карты: min 44×44px.

`site/css/tree-viz.css`:

- `.tree-viz-gens select { min-width: 0; max-width: 100%; }` — снять `9rem`.
- `.tree-viz-modes`: на ≤720px не `inline-flex` без переноса — `flex-wrap: wrap` или столбик; кнопки режимов не шире вьюпорта.
- Тулбар схемы: `flex-wrap: wrap`, `min-width: 0` у детей.
- `.tree-viz-viewport { width: 100%; max-width: 100%; }` (height можно `min(55vh, 420px)` на узкой — should, чтобы тулбар+корень влезли без скролла страницы ради рамки).

`site/css/map-viz.css`: тот же контракт тулбара/кнопок/вьюпорта; колонки с 800px уже ломаются — ок.

## 4. JS древа и карты

`site/js/tree-viz.js` → `initialView`:

```
if (viewport.clientWidth < 720) { fitView(...); return; }
// иначе существующий tooWide && focus → k = 1
```

Pinch (оба вьюпорта):

- Слушать второй `pointerdown` / `touchstart` с двумя точками.
- Масштаб = отношение дистанций; якорь — середина пары; диапазон `k` как у `zoomAt` (древо 0.12–2.8, карта до 3.2).
- Пока pinch: не считать это кликом по карточке (`moved = true`).
- Колесо оставить для десктопа.

Подсказки заменить:

- Древо: «Перетаскивание — сдвиг. Масштаб — кнопки − ⊡ + или щипок. Карточка — новый корень, «профиль» — персона.»
- Карта: без «колесо» как единственного масштаба.

`site/js/blocks.js`: label «Корень» → разметка `.toolbar.toolbar-filters`.

## 5. Что не делать

- Пересчёт hourglass под ширину, смена `CARD_W`.
- Leaflet / жест браузера вместо своей камеры (`touch-action: pan-y` сломает pan схемы).
- Новые блоки, импорт, community.
- Смешивать с `#/records` / `#/churches` в одном diff, если мешает приёмке телефона.
- Ломать `@media print` древа.

## 6. Файлы

| Файл | Действие |
|------|----------|
| `site/css/book.css` | селекты, panel, timeline, tree-level, overflow |
| `site/css/tree-viz.css` | тулбар, gens select, viewport, кнопки |
| `site/css/map-viz.css` | pinch-кнопки, тулбар |
| `site/js/tree-viz.js` | initialView, pinch, hint |
| `site/js/map-viz.js` | pinch, hint |
| `site/js/blocks.js` | тулбар корня |
| `tools/build_standalone.py` | сборка после CSS/JS |
| `docs/` / Pages | **после** кода, если так публикуете демо; architect не публикует |

Прогон: DevTools 320 и 390 + реальный iPhone на Pages, когда соберёте.

## 7. Приёмка

1. 320px, `#/tree`: панель «Корень» целиком в экране, бордер не уезжает вправо.
2. Первый кадр: схема вписана, карточки визуально < 190 CSS-пикселей.
3. Масштаб кнопками и/или щипком, без мыши.
4. `#/timeline`, `#/people` (поиск), `#/map`, `#/stats` — нет горизонтального скролла `body`.
5. ≥900px: режимы древа, pan-zoom, печать — без регрессии.
6. `книга-рода.html` обновлён сборкой.

## 8. Очередь

inbox `to: developer`, priority high. qa — телефонный проход после кода (можно тот же агент, что stats/map).

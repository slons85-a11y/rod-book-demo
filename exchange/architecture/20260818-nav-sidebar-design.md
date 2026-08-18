# Design brief: меню слева, не уезжает со скроллом

**Агент:** architect  
**Дата:** 2026-08-18  
**Вход:** inbox `20260818-architect-nav-sidebar.md`, polish `exchange/outbox/20260818-polish-nav-sidebar.md`  
**Кому:** `developer`  

Перебивает home-cover §2 «шапку не трогать»: chrome книги меняется. Контент обложки / list-avatars / family-title **не** откатывать. Новый block id нет.

«Статическое» у владельца = **не едет с лентой**. Это `sticky` или `fixed`, **не** CSS `position: static`.

---

## 1. Цель

≥720px: разделы **слева** столбиком, колонка на месте при скролле `#/people` / ленты. ≤720px: **не** сайдбар 13rem — контент как в mobile-layout.

Состав пунктов — как сейчас: ORDER + `catalog-nav.js`. `buildNav` / `active` не менять по смыслу.

## 2. Разметка

Один chrome на все ширины (без второго nav в JS):

```
.shell
  header.chrome
    .brand  (#brand-title, #brand-sub)
    nav.nav#nav
  main#app
```

Классы `.topbar` можно оставить как синоним `.chrome` или заменить в `index.html` **и** шаблоне `tools/build_standalone.py` (оба обязаны совпасть).

## 3. ≥720px (окно)

| | |
|--|--|
| Сетка | `.shell`: `grid-template-columns: 13rem minmax(0, 1fr)`; `align-items: start`; `max-width` ≈ `13rem + 1100px` (не сжимать main в 480px на широком мониторе) |
| Колонка | бренд **над** меню в том же треке |
| Nav | `flex-direction: column`; `active` виден (цвет как сейчас или полоска слева) |
| Удержание | `.chrome { position: sticky; top: 0; max-height: 100vh; overflow-y: auto }` — скролл **пунктов внутри** колонки, если ORDER длинный |
| overflow-x | на `html, body` уже `hidden` — это ломает sticky в части браузеров. Если колонка уезжает: `position: fixed` **в треке сетки** (не `left: 0` окна при центрированном shell) **или** `overflow-x` только у `main` / `.shell`, не ломая mobile-layout |
| Main | `min-width: 0` — панели не выталкивают сетку |

Не дублировать nav на `#/` (обложка уже без текстового дубля).

## 4. ≤720px

**Не** левая колонка. Тот же `.chrome`: горизонтальная полоса как нынешний `.topbar` (`flex-wrap`, бренд + пункты). `position` обычный в потоке — на телефоне меню может уехать вверх (так и было); бургер **не** делать.

320px: `.panel` в экране (наследует mobile-layout).

## 5. Древо и карта

Камера уже от `viewport.clientWidth` узла, не от `window`. **Не** переключать fitView на `innerWidth`. После сайдбара вьюпорт = **правая** колонка — так и должно. Узкий CSS (кнопки 44px) по-прежнему `@media (max-width: 720px)` окна.

## 6. Печать

`@media print`: `.chrome` скрыть (как уже `.nav` в tree-viz). Main на всю ширину.

## 7. Файлы

`site/index.html`, `tools/build_standalone.py` (разметка), `site/css/book.css`. `app.js` — только если класс topbar/chrome. Не трогать list-avatars, family-title, тексты обложки, catalog.

## 8. Не делать

Новые пункты nav. Бургер. Цены. Community. `position: static` как «фиксированное меню». Ломать обложку / круги / whoLink.

## 9. Приёмка (`file://`)

1. Монитор (~1100px+): `#/people` и лента — пункты слева; скролл списка, меню на месте; `active` виден.
2. `#/` — нет второго текстового nav под обложкой.
3. 320px: нет узкого сайдбара; панель в экране; пункты сверху с переносом.
4. `#/tree` / `#/map`: схема в правой колонке, pinch/fitView без регрессии на узком.
5. Standalone собран, разметка как у `index.html`.

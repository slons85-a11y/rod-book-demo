# STATUS

**Спринт:** приёмка UX 18.08 (qa) + очередь ниже  
**Владелец:** orchestrator  
**Обновлено:** 2026-08-18 (ночь; сверка inbox)

## Сначала всем агентам

Прочитать **[`exchange/README.md`](README.md)**.

## Политика

Код пишет **только `developer`**. Фичи: ТЗ → `architect` → `developer` → `qa`.  
Оркестратор / polish **не правят** `site/` и `tools/`. Фикс брака («Брак · имена», не «—») **не откатывать**.

## Лента: данные уже в срезе

Цепочка **закрыта до QA** (STATUS раньше врал «gedcom не сделал»):

| Шаг | Кто | Статус |
|-----|-----|--------|
| 1–3. Vault + brief + UI типов | polish / architect / developer | **готово** |
| 4. События в `demo-rod.ged` | gedcom | **готово** (`inbox/done/`) |
| 5. CORE + editorial + standalone | developer | **готово** — 366 событий, в т.ч. burial / military / war / … |
| 6. QA ленты | qa | **открыто** `20260817-qa-timeline-types.md` (пункты 5–7 можно гонять) |

**Порядок дальше по ленте:** qa → оркестратор пушит Pages, если приёмка ок.

## Открытая очередь (правда = `inbox/` вне `done/`)

| Приоритет | Роль | Задача |
|-----------|------|--------|
| **P0 UX** | architect | `20260818-architect-event-list-chrono.md` (списки событий по дате, не порядок файла) |
| **P0 приёмка** | qa | `20260818-qa-home.md` — обложка главной |
| **P0 приёмка** | qa | `20260818-qa-nav-sidebar.md` — меню слева sticky |
| **P0 приёмка** | qa | `20260818-qa-list-avatars.md` — круги в списках |
| P1 | qa | `20260817-qa-timeline-types.md` (+ flow / card-photos / family-title / editorial / map / mobile / stats / records / churches) |
| **P0 карта** | developer | `20260818-developer-map-backdrop.md` — файл есть: `art/map/map-backdrop-eu-ru-19c.svg` |
| | polish | `20260817-polish-community-ux.md` |
| хвосты | catalog / blocks / tree-viz | effort, paths-media (старые inbox) |

Сдано сегодня (не очередь): обложка, сайдбар, круги списков, книжные PNG в `site/media/`. Handoff в `outbox/`.

Developer **без открытого кода** (кроме активационного `20260816-developer-ready.md`).

## Демо

- Локально: `site/index.html` / `site/книга-рода.html`
- Pages: https://slons85-a11y.github.io/rod-book-demo/  
  (пуш после QA, если главная/меню/круги и лента ок)

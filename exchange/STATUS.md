# STATUS

**Спринт:** новые типы событий в демо (блокер = gedcom)  
**Владелец:** orchestrator  
**Обновлено:** 2026-08-17

## Сначала всем агентам

Прочитать **[`exchange/README.md`](README.md)**.

## Политика

Код пишет **только `developer`**. Фичи: ТЗ → `architect` → `developer` → `qa`.

## Почему на ленте нет «Армия / Война / …»

Цепочка **оборвана на данных**, не на UI:

| Шаг | Кто | Статус |
|-----|-----|--------|
| 1. Каталог типов + 112 assignments | polish / vault | **готово** `fixtures/demo-rod/vault/events/` |
| 2. Brief: чекбоксы, подписи, мультивыбор | architect | **готово** |
| 3. UI + теги CONF/EDUC/CENS в импортёре | developer | **готово** (inbox done) |
| 4. Вписать события в `demo-rod.ged` | **gedcom** | **НЕ сделано** ← открытый `20260817-gedcom-demo-events.md` |
| 5. Перегон CORE + editorial + standalone + `docs/` | developer | ждёт шаг 4 |
| 6. QA ленты | qa | `20260817-qa-timeline-types.md` (смысл после шага 5) |

Сейчас в `site/data/core.json` только: **birth, death, marriage, baptism, occupation**.  
В `.ged` нет BURI / RESI / EVEN military|war|… — фильтр честно показывает лишь то, что есть в срезе.

**Порядок дальше:** `gedcom` → `developer` (import → embed editorial → standalone → обновить `docs/index.html`) → `qa` → оркестратор пушит Pages.

## Открытая очередь (ориентир; правда = `inbox/` вне `done/`)

| Приоритет | Роль | Задача |
|-----------|------|--------|
| **P0 блокер** | gedcom | `20260817-gedcom-demo-events.md` |
| P0 после gedcom | developer | новый inbox на перегон (создаст gedcom/orchestrator после outbox) |
| P1 | qa | `20260817-qa-timeline-types.md` (после данных) |
| | developer | `20260817-developer-map-arcs.md`, `…-map-readability.md` |
| | qa | mobile / map / records / churches / editorial / stats… |
| | polish | `20260817-polish-community-ux.md` |
| | catalog / blocks / tree-viz | старые effort / paths-media |

Сданные handoff — в `outbox/`, это **не** очередь.

## Демо

- Локально: `site/index.html` / `site/книга-рода.html`
- Pages: https://slons85-a11y.github.io/rod-book-demo/  
  (после шага 5–пуш — новые типы появятся и там)

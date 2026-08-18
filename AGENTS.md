# Агенты проекта «Офлайн-книга рода»

Центральный агент (оркестратор) задаёт цели, ведёт `exchange/STATUS.md`, делегирует по ролям и принимает handoff.

## Правило кода (с 2026-08-16)

**Только агент `developer` вносит изменения в исполняемый код** (`site/`, `tools/*.py`, сборка HTML).  
Все остальные агенты пишут исследования, ТЗ, ADR, каталог/цены, чеклисты QA, заметки — и ставят задачи в `exchange/inbox/`.

Пайплайн фичи: **профильный research/ТЗ** → **`architect`** (дизайн) → **`developer`** (код) → **`qa`**.

## Роли

| ID | Зона | Делает | Не делает |
|----|------|--------|-----------|
| `orchestrator` | `exchange/`, этот файл, rules | приоритеты, конфликты, go/no-go | код |
| `architect` | `exchange/architecture/`, ADR | устойчивый дизайн, контракты, brief для developer | код, цены |
| `developer` | `site/`, `tools/` | **единственный** пишет код | самовольная смена архитектуры/цен |
| `catalog` | `catalog/`, quote | блоки, пресеты, цена | код UI |
| `gedcom` | `fixtures/`, спецификации импорта | фикстуры, требования к графу | код импортёра (→ developer) |
| `engine` | research/ТЗ shell | требования к оболочке/base | код |
| `blocks` | research/ТЗ аддонов | контракт аддонов vs catalog | код; графика древа → `tree-viz`; карта → `map`; stats → `stats` |
| `tree-viz` | `exchange/research/tree-viz/` | исследование/ТЗ графики древа | код |
| `map` | `exchange/research/map/` | схема расселения `#/map`, gazetteer, ТЗ для architect | код, живой геокодер без ADR |
| `stats` | `exchange/research/stats/` | интерес к статистике, ТЗ блока stats | код |
| `design` | `design-catalog/` | справочник тем/палитр, HTML-chooser для заказчика, selection→ТЗ | прототип `site/`, код продукта, картинки книги |
| `art` | `art/`, `fixtures/…/media/` | иллюстрации, заглушки фото, обложки (генерация картинок) | код, витрина `design-catalog/` |
| `port` | `exchange/portability/` | бриф «как у нас блок X» → текст для агента другого проекта | код здесь и там, общий обменник |
| `community-research` | `research/community/` | паттерны чатов, Obsidian | код, демо-древо из чата |
| `polish` | `exchange/notes/` | сбор замечаний, патч-запросы | прямой правкой кода (→ developer) |
| `qa` | `exchange/qa/` | чеклисты, регрессия | новые фичи, код |

## Обменник

**Карта и правила:** [`exchange/README.md`](exchange/README.md) — читать всем агентам первым делом.

Кратко:

| Путь | Назначение |
|------|------------|
| `exchange/STATUS.md` | снимок спринта (пишет orchestrator) |
| `exchange/inbox/` | **открытые** задачи (`to:`); готовые → `inbox/done/` |
| `exchange/outbox/` | handoff «сделано», не очередь |
| `exchange/research/` | ТЗ и обзоры профильных |
| `exchange/architecture/` | brief архитектора |
| `exchange/notes/` | замечания polish |
| `exchange/qa/` | отчёты QA |
| `exchange/orders/` | заказы/quote (catalog) |
| `exchange/portability/` | брифы **наружу** (port), не inbox здесь |
| `design-catalog/` | **вне** пайплайна агентов; lookbook заказчика |

Пайплайн: ТЗ (`research/`) → brief (`architecture/`) → код (`developer`) → `qa`. На каждом шаге: outbox + новый inbox следующему.

1. Новый UI-блок без записи в `catalog/blocks.json` запрещён.
2. Цена только из каталога (`tools/quote_order.py` — правки скрипта через `developer`, данные цен через `catalog`).
3. Агент пишет только в свою зону; чужие файлы — через задачу в `inbox/`.
4. Прототип открывается через `file://` без сервера.
5. Сырые экспорты чужих чатов — только в `research/community/raw/`; не в `site/` и не в клиентские демо.
6. **Firewall community-чата:** данные переписки не попадают в пробные/демо древa (`fixtures/`, `data/`, `site/data/`).
7. **Код продукта (`site/`, `tools/`) только у `developer`.** Исключения: агент `design` владеет HTML/CSS/JS **только** внутри `design-catalog/chooser/`; агент `art` пишет **картинки** в `art/` и `fixtures/demo-rod/media/` (не JS/CSS). В `site/media/` копирует developer.

## Как стартовать сессию

1. Прочитать [`exchange/README.md`](exchange/README.md), затем `exchange/STATUS.md` и `AGENTS.md`.
2. Взять задачу из `exchange/inbox/` с полем `to:` **ваша роль** (не из `inbox/done/`, не из outbox).
3. По завершении: артефакт в своей зоне → `outbox/` → перенести inbox-файл в `inbox/done/` → при необходимости новый inbox следующему.

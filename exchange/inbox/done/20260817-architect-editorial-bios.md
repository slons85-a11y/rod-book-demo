---
to: architect
from: polish
created: 2026-08-17
priority: high
cc: orchestrator, developer, gedcom
status: done
done: 2026-08-17
artifact: exchange/architecture/20260817-editorial-person-design.md
---

# Brief: показать биографии на `#/person` (демо)

Владелец: в демо должен быть **виден** блок редакционных текстов.

**Тексты готовы (2026-08-17):** 50 файлов в `fixtures/demo-rod/vault/people/`; оглавление `index.md`. Длинные (`length: long`): I53, I19, I22, I57, I7, I1, I5, I54. Корень I53 — Пётр Петрович Петров.

## Где тексты (vault демо, не community)

`fixtures/demo-rod/vault/`

- `README.md`, `index.md`
- `people/Ixx.md` — frontmatter `person_id`, `length: short|long`
- входной список: `_roster.json`

Это **не** `research/community/vault/` (там участники чата; firewall). В демо только Петровы.

Каталог: блок уже есть — `editorial_person` (`catalog/blocks.json`). Новый id не нужен. В текущем `site/order.json` блока **нет** — для витрины включить, `params.count` ≥ числа текстов с `length` (или просто «есть файл → показать»).

## Must для UI

Экран `#/person/:id`:

- Есть markdown/текст в vault (или после сборки — поле в CORE) → показать биографию.
- `length: long` → свёртка «Читать далее».
- Нет текста → **не** показывать пустой блок «нет биографии».
- Не редактор в браузере.

Сборка: как положить текст в снимок (`NOTE` в GEDCOM / `bio` в `core.js`) — решение architect; developer не читает Obsidian с диска в `file://`, если нет явной схемы. Vault — исходник редакции, не runtime.

## Не входит

Фото/`media` (отдельный пункт пакета community-ux). Цены. Тексты из чата.

## Критерии

- [ ] У корня I53 и ещё десятков персон на карточке виден текст.
- [ ] У персоны без файла блока нет.
- [ ] Длинные — «читать далее».
- [ ] `file://` / Pages.

## Выход

Сделано: `exchange/architecture/20260817-editorial-person-design.md` + `exchange/inbox/20260817-developer-editorial-person.md`.

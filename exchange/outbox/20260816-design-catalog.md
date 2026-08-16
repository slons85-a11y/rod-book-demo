---
from: design
to: orchestrator
artifact_path: design-catalog/chooser/index.html
done_criteria: витрина file://; заказчик копирует обычный текст без JSON и без служебных id; site/ не тронут
date: 2026-08-16
notes: inbox 20260816-design-catalog.md; применение токенов к прототипу Петровых не делалось и не требуется
---

# Handoff: справочник оформления + HTML-chooser

Код продукта (`site/`, `tools/`) не менялся. Lookbook — только `design-catalog/`.

## Артефакты

- Витрина заказчика: `design-catalog/chooser/index.html` (открыть двойным щелчком)
- Таксономия: `design-catalog/knowledge/taxonomy.md`
- Сценарий выбора: `design-catalog/knowledge/how-to-choose.md`
- Токены: `design-catalog/tokens/` (палитры, шрифты, настроения, плотности + `catalog.json`)
- Образцы подписей: `design-catalog/samples/`
- Шаблоны выбора: `design-catalog/selections/_template.selection.md` (текст для письма)

## Инвентарь id

- mood: `usadba`, `arhiv`, `albom`, `letopis`, `svetlyi-tom`
- palette: `archive-linen`, `manor-ink`, `soviet-album`, `northern-slate`, `lamp-amber`, `salt-paper`
- typeface: `serif-kniga`, `para-usadba`, `sans-spravochnik`, `mashinka-arhiv` (системные стеки, офлайн)
- density: `vozduh`, `kniga`, `spravochnik`
- направления для сравнения: `dir-usadba`, `dir-arhiv`, `dir-albom`, `dir-svetlyi`

Превью — вымышленные Ивановы («Иван Петров», «Самара»). Не фикстура Петровых, не community-чат.

## Как в ТЗ

Chooser копирует обычный текст (русские названия). Менеджер вставляет его в письмо и в `design-catalog/selections/`. Дальше: фрагмент ТЗ → **architect** → **developer**. Прототип `demo-rod` не перекрашивать.

## Для STATUS

Снять пункт design из очереди спринта. Chooser не заменяет демо `site/книга-рода.html`.

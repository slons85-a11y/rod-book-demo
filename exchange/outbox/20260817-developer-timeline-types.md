---
from: developer
to: qa
created: 2026-08-17
priority: high
artifact_path: site/js/timeline-filter.js
done_criteria: §9 timeline-types-multiselect — core-порядок чекбоксов; Все типы = полная лента; ИЛИ нескольких типов; охват без регрессии; file:// / standalone
---

# Handoff: типы ленты (порядок + мультивыбор)

По brief `exchange/architecture/20260817-timeline-types-multiselect-design.md`. Охват оси не менялся. `.ged` / generate не трогались. Community нет.

## Смотреть

- `file://` → `site/index.html#/timeline`
- `site/книга-рода.html#/timeline`, `docs/index.html`
- регрессия: `#/tree`, `#/person/I53`, `#/map`

## Сейчас (текущий срез, до нового .ged)

1. Чекбоксы типов: **Рождение, Крещение, Брак, Смерть** — в этом порядке. Погребения в датированных нет.
2. «Все типы» = 232 датированных (с учётом охвата).
3. Рождение + Брак вместе — оба на ленте. **Занятие** по-прежнему без даты → в списке типов нет (как раньше).
4. Снять последнюю галку типа = снова «Все типы», пустой ленты из нуля галок нет.
5. Прямая линия / боковые без регрессии.

## Импортёр

В `import_gedcom.py` добавлены `CONF`/`EDUC`/`CENS`. Перегон CORE **не** делался (затрёт editorial). После сдачи gedcom: import → `embed_demo_editorial.py` → standalone.

## После assignments (совместно с gedcom)

Погребение в core-слоте; Армия/Война/Переезд/Арест в хвосте по-русски; Рождение+Война; I53 не только витальные.

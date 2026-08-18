---
from: developer
to: qa
created: 2026-08-18
priority: high
artifact_path: site/js/app.js
done_criteria: §11 home-cover — обложка, не дубль nav; 320px без второго h1; standalone
---

# Handoff: главная как обложка

По brief `exchange/architecture/20260818-home-cover-design.md`. Family-title / whoLink не трогались. Миниатюры списков — отдельный diff.

## Смотреть (`file://`, Петровы)

- `#/` ~1100px: две колонки, справа схема места, внизу Люди / Древо / Лента / Карта. Нет «К списку людей → · Древо · …»
- 320px: нет второго h1; фронтиспис 4:3; чипы переносятся; входы столбиком ≥44px
- абзацы про экземпляр / сборку / спелую ветку; нет «загрузите GEDCOM»
- тизер рекордов — одна строка; тизер био — кусок I53 + «Читать»
- `site/книга-рода.html` / `docs/index.html`

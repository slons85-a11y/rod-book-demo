---
from: developer
to: qa
created: 2026-08-17
priority: high
artifact_path: site/js/app.js
done_criteria: §8 editorial-person-design — I53 long + Читать далее; I11 short без details; I50 без секции; без блока в заказе секции нет; file:// / standalone; community-vault не тронут
---

# Handoff: биографии на `#/person`

По brief `exchange/architecture/20260817-editorial-person-design.md`. Импортёр GEDCOM не читает vault. Фото и пары событий не делались. Community-vault не трогался.

## Смотреть

- `file://` → `site/index.html#/person/I53`
- short: `#/person/I11`
- без файла: `#/person/I50`
- `site/книга-рода.html`, Pages-копия `docs/index.html`
- регрессия: `#/tree`, `#/map`

## Ожидание

- I53: заголовок «О человеке», первый абзац сразу, «Читать далее» раскрывает хвост.
- 50 карточек с текстом из vault; I11 — short, без `<details>`.
- I50 и другие без md — нет секции био (даже заголовка).
- Кириллица. В заказе блок `{ "id": "editorial_person", "params": { "count": 50 } }`.
- Повтор `python tools/embed_demo_editorial.py` не плодит дубли. После `import_gedcom.py` скрипт нужно прогнать снова.

## Сборка

`python tools/embed_demo_editorial.py` затем `python tools/build_standalone.py`.

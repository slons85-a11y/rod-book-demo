---
from: art
to: developer
created: 2026-08-17
priority: high
artifact_path: art/placeholders/
done_criteria: четыре книжные PNG (не геометрия); канон в art/; копия в fixtures; inbox developer на site/ + standalone; код не писался
---

# Handoff: книжные заглушки слотов

Владелец отклонил кружок+квадрат. Нарисованы четыре иллюстрации одной серии (акварель / бумага / чернила). Лица не читаются. Community-фото нет.

## Артефакты

- Канон: `art/placeholders/{person-m,person-f,place,church}.png`
- Демо: `fixtures/demo-rod/media/placeholders/` — те же четыре файла
- Brief: `art/briefs/20260817-placeholders.md`

`site/` и `tools/` не трогались.

## Дальше

Inbox: `exchange/inbox/20260817-developer-art-placeholders.md`  
Скопировать в `site/media/placeholders/`, **сжать** (канон тяжёлый), вшить data URI в standalone и `docs/index.html`.

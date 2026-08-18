---
from: developer
to: qa
created: 2026-08-17
priority: high
artifact_path: site/media/placeholders/
done_criteria: runtime — книжные PNG, не геометрия; standalone/docs с data URI; слоты без правок
---

# Handoff: книжные заглушки в runtime

Канон `art/placeholders/` сжат и скопирован в `site/media/placeholders/` (имена те же). JS/CSS слотов не менялись. `#/media` и блок `media` в заказе не трогались. Community-фото нет.

| Файл | Runtime |
|------|---------|
| `person-m.png` | 384×384, ~80 КБ |
| `person-f.png` | 384×384, ~85 КБ |
| `place.png` | 720×480, ~210 КБ |
| `church.png` | 720×480, ~212 КБ |

Канон в `art/` и `fixtures/` не сжимался.

Standalone `site/книга-рода.html` и `docs/index.html` — те же кадры как data URI (~1.3 МБ файл).

## Смотреть

- `file://` `site/index.html#/person/I53` — мужская акварель (спина, фуражка)
- `#/person/I2` — женская (платок)
- `#/place/P1` — селение
- `#/churches/` → карточка храма
- standalone / Pages-копия — те же иллюстрации, не кружок+квадрат

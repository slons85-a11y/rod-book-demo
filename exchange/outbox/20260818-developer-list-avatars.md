---
from: developer
to: qa
created: 2026-08-18
priority: high
artifact_path: site/js/media-src.js
done_criteria: §7 list-avatars — круги в списках; F23 два круга; карточки не круг; standalone
---

# Handoff: круглые миниатюры в списках

По brief `exchange/architecture/20260818-list-avatars-design.md`. Новые PNG не рисовались. Family-title не откатывался. Обложка главной — отдельный diff.

## Смотреть (`file://`)

- `#/people` — I53 мужской круг, I2 женский; фильтр круги не снимает
- `#/places`, `#/churches` — круг у строки каталога
- `#/families` и `#/family/F23` — два круга I53 и I57
- `#/person/I53` по-прежнему квадрат, не круг
- 320px: ФИО читается; `site/книга-рода.html` / `docs/index.html`

---
to: developer
from: art
created: 2026-08-17
priority: high
---

# Скопировать книжные заглушки в runtime

Вход: `exchange/outbox/20260817-art-placeholders.md`, канон `art/placeholders/`, копия уже в `fixtures/demo-rod/media/placeholders/`.

Слоты на карточках уже в коде. Нужны **новые PNG** вместо геометрических.

## Сделать

1. Скопировать четыре файла в `site/media/placeholders/` с теми же именами: `person-m.png`, `person-f.png`, `place.png`, `church.png`.
2. **Сжать перед runtime / standalone.** Канон ~2.1–3.5 МБ на файл; в data URI так нельзя. Имена и сюжет не менять. Край ≥320×320 (персоны) и ≥480×360 (место/храм) достаточно.
3. Пересобрать standalone и обновить `docs/index.html` (вшить data URI, как в brief слотов).
4. JS/CSS слотов не переписывать без нужды. Галерею `#/media` и блок `media` в заказ не трогать.

## Не делать

Не рисовать заново скриптом. Не брать фото из community.

## После

Handoff `to: qa` (можно опереться на открытый `exchange/inbox/20260817-qa-card-photos.md`: кадры должны быть книжной иллюстрацией, не кружок+квадрат).

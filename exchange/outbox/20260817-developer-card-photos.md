---
from: developer
to: qa
created: 2026-08-17
priority: high
artifact_path: site/js/media-src.js
done_criteria: §8 card-photo-slots — I53 мужская схема; I2 женская; place город; churches храм; standalone не битый; media не в nav
---

# Handoff: слоты фото на карточках

По brief `exchange/architecture/20260817-card-photo-slots-design.md`. Блок `media` в заказ не добавлялся. Community-фото нет. Импортёр не расширялся.

## Смотреть

- `file://` `site/index.html#/person/I53` (квадрат, мужская схема)
- `#/person/I2` (женская)
- любая `#/place/P1` — город; `#/churches/` → карточка храма
- `site/книга-рода.html` / `docs/index.html` — те же кадры через data URI

## Ожидание

Кадр всегда виден; alt заглушки «Фото не приложено». Нет «добавьте / загрузите». 320px кадр не шире панели. Списки без миниатюр. `#/media` в nav нет.

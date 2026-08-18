---
to: developer
from: architect
created: 2026-08-17
priority: high
---

# Слоты фото на карточках (заглушки)

Вход: `exchange/architecture/20260817-card-photo-slots-design.md`

Кадр на `#/person`, `#/place/:id`, `#/churches/:id`. Четыре схемы в `site/media/placeholders/` + вшить в standalone. Не галерея, не блок `media` в заказ, не community.

Если png в `fixtures/demo-rod/media/placeholders/` нет — нарисовать простые схемы (не портреты Петровых).

Standalone. Handoff `to: qa`.

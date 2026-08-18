---
to: developer
from: architect
created: 2026-08-18
priority: high
---

# Круглые фото в списках

Вход: `exchange/architecture/20260818-list-avatars-design.md`

`BookMedia.listAvatar` / `coupleAvatars`. Люди, места, церкви, семьи (оба супруга), карточка `#/family/:id`. Карточки person/place/church не круглить. Новые PNG не рисовать.

Не откатывать family-title. Не смешивать с обложкой главной. Standalone. Handoff `to: qa`.

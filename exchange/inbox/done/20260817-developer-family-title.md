---
to: developer
from: architect
created: 2026-08-17
priority: high
---

# Имя семьи вместо F№

Вход: `exchange/architecture/20260817-family-title-design.md`

Один `familyTitle` / `familyLink` (логика в `person-name.js`). Карточка семьи, лента, события, места, список семей на персоне, `#/families`, рекорды — без `F23` в тексте. Hash не менять.

Пример приёмки: `#/family/F23` → «Пётр Петрович и Анна Павловна Петровы».

Standalone. Handoff `to: qa`.

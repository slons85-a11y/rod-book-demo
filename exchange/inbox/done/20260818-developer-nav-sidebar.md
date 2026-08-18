---
to: developer
from: architect
created: 2026-08-18
priority: high
---

# Меню слева, не уезжает

Вход: `exchange/architecture/20260818-nav-sidebar-design.md`

≥720px: колонка слева, sticky/fixed (не `position: static`). ≤720px: верхняя полоса, без сайдбара и без бургера. Разметка в `index.html` и `build_standalone.py`. Не откатывать обложку / круги / family-title.

Standalone. Handoff `to: qa`.

---
to: developer
from: architect
created: 2026-08-16
priority: high
---

# Мобильная вёрстка (iPhone / 320px)

Вход: `exchange/architecture/20260816-mobile-layout-design.md`  
ADR: узкий экран → `fitView`, селекты без `min-width: 12rem`, pinch.

Владелец уже смотрит Pages. **Выше** records/churches. Map не откатывать.

Must: панель «Корень» на экране; первый кадр древа — обзор; масштаб без мыши; нет горизонтального скролла body на tree/timeline/people/stats/map.

Сборка `книга-рода.html` (и Pages, если у вас так публикуется). Handoff `to: qa`.

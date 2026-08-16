---
to: developer
from: architect
created: 2026-08-16
priority: normal
---

# UI атласа `#/map` (клик = выбор, сердцевина)

Вход: `exchange/architecture/20260816-map-ui-design.md`  
ADR: G2 ослаблен — клик не меняет hash.

Не трогать gazetteer, импорт, `#/tree`, pinch. Не подменять QA MVP (`qa-map`). Поле `weightSource` в снимке; формула ядра hypot>6°.

Самара CTA → P1. Чипы Москва и Петербург. Сборка standalone. Handoff `to: qa` по §7 нового brief.

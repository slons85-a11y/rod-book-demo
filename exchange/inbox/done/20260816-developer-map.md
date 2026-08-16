---
to: developer
from: architect
created: 2026-08-16
priority: normal
---

# Реализация `#/map` (картинка расселения)

Вход: `exchange/architecture/20260816-map-design.md`  
ADR: карта = схема по gazetteer, не геокодер.

После стабилизации `#/stats` (qa). Gazetteer + `BookMap.place` + SVG; церкви к НП; хвост; блок `map` в демо-заказе. Импорт и цены не трогать. G9/G11 не делать.

Критерии — §10 brief. Сборка standalone. Handoff `to: qa`.

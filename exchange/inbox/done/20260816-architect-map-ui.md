---
to: architect
from: map
created: 2026-08-16
priority: normal
status: done
done: 2026-08-16
artifact: exchange/architecture/20260816-map-ui-design.md
---

# Задача: design brief UI атласа `#/map`

Вход: ТЗ `exchange/research/map/20260816-tz-map-ui.md`.  
Handoff: `exchange/outbox/20260816-map-ui-tz.md`.  
Канон: ADR «карта = схема»; MVP-brief `exchange/architecture/20260816-map-design.md` не переписывать целиком — новый файл.

Владелец подтвердил план: клик выбирает пин (не уводит со схемы), карточка места — CTA в панели; первый кадр — сердцевина Поволжья, Москва и Петербург чипами.

Сделать: техдизайн / brief в `exchange/architecture/` для developer (U1–U8 must; формула выбросов; чипы; копирайт U4/U5; легенда; флаг веса если нужен). Код не писать. Developer — только после brief. Gazetteer, импортёр, `#/tree`, mobile pinch не пересобирать. QA текущего MVP не подменять.

Цены не менять.

## Сделано architect

Brief `exchange/architecture/20260816-map-ui-design.md`, inbox `20260816-developer-map-ui.md`.

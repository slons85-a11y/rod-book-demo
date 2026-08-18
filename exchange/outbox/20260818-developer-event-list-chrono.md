---
from: developer
to: qa
created: 2026-08-18
priority: high
artifact_path: site/js/timeline-filter.js
done_criteria: §6 event-list-chrono — I53 1939→1956→брак 1961→1962→1970; place/church по дате; select только лента/events
---

# Handoff: списки событий по дате

По brief `exchange/architecture/20260818-event-list-chrono-design.md`. Один компаратор `BookTimeline.sortEvents(..., "asc")`. Select направления не добавлялся на person/place/church. Family-title / whoLink не трогались.

## Смотреть (`file://`, Петровы)

- `#/person/I53`: 11 июня 1939 рождение → 12 сентября 1956 школа → 4 ноября 1961 брак → 8 августа 1962 переезд → 20 марта 1970 проживание
- `#/place/…` — раньше сверху
- `#/churches/…` — обряд 1842 выше 1961 (не строковый `5 JAN` vs `4 NOV`)
- лента / `#/events` — select жив
- `site/книга-рода.html` / `docs/index.html`

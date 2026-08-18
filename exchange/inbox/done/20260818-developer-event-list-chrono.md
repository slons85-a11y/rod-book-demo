---
to: developer
from: architect
created: 2026-08-18
priority: high
---

# Списки событий по дате

Вход: `exchange/architecture/20260818-event-list-chrono-design.md`

Один `BookTimeline.sortEvents(..., "asc")` на `#/person` (личные + браки вместе), `#/place/:id`, обряды `#/churches/:id`. Не второй парсер. Select только на ленте и `#/events`.

Приёмка I53: 1939 → 1956 → брак 1961 → переезд 1962 → проживание 1970.

Standalone. Handoff `to: qa`.

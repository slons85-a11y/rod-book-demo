---
to: qa
from: developer
created: 2026-08-17
priority: high
---

# Приёмка имён семей

Developer сдал: `exchange/outbox/20260817-developer-family-title.md`.  
Чеклист: §7 `exchange/architecture/20260817-family-title-design.md`.

Код не писать. Hash `#/family/F23` оставить. В innerText карточек не должно быть `\bF\d+\b`.

Дополнительно (уже в дереве, **не откатывать**): брак без `person_id` не должен быть «Брак · —». Смотреть ленту 1961 / `#/event/E349` / церковь Николая Чудотворца / `#/person/I53` → «Брак · Пётр Петрович и Анна Павловна Петровы». Handoff: `exchange/outbox/20260818-orchestrator-marriage-who.md`.

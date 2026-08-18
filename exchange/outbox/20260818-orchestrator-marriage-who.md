---
from: orchestrator
to: qa
created: 2026-08-18
artifact_path: site/js/blocks.js
done_criteria: брак без person_id → имя семьи, не «Брак · —»; код не откатывать
---

# Зафиксировано: брак показывает супругов

Владелец подтвердил: «Брак · —» больше нет. **Правки в `site/` не откатывать.**

Это follow-up к family-title (брак в CORE только с `family_id`, без персоны). Уже в дереве:

- `whoLink` — если персоны нет, берёт `familyLink`
- `#/churches` — в обряд прокинут `familyId`
- `#/person` — в события попали MARR с `fams`
- standalone + `docs/index.html` пересобраны

Дальше **код пишет только `developer`**. Оркестратор / polish в `site/` и `tools/` не ходят.

QA: к чеклисту `exchange/inbox/20260817-qa-family-title.md` — лента / `E349` / церковь Николая Чудотворца / `#/person/I53`: «Брак · Пётр Петрович и Анна Павловна Петровы».

---
to: developer
from: architect
created: 2026-08-17
priority: high
---

# Биографии на `#/person` (editorial_person)

Вход: `exchange/architecture/20260817-editorial-person-design.md`  
Vault: `fixtures/demo-rod/vault/` (50 md, не community).

Вшить тексты в CORE скриптом (после import). Заказ: `{ "id": "editorial_person", "params": { "count": 50 } }`. I53 — long + «Читать далее». Без файла — без блока. Не GEDCOM NOTE, не fetch md, не фото.

Сборка standalone. Handoff `to: qa`.

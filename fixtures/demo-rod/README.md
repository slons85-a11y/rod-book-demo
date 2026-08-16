# Демо-род Петровых (кириллица)

Вымышленный GEDCOM для русскоязычных демо и скринов.

- **Не** историческая генеалогия
- ~100 персон, Самарская / Симбирская губ., церкви
- Генерация: `python tools/generate_demo_rod_gedcom.py` (доп. события из `vault/events/assignments.json`; не гонять, если правили `.ged` вручную без assignments)
- Импорт: `python tools/import_gedcom.py --fixture demo-rod`
- Редакционные тексты (после импорта, иначе поле затрётся): `python tools/embed_demo_editorial.py`

Vault: `fixtures/demo-rod/vault/people/` — вымысел Петровых, не community-чат.

Дополнительные события ленты (погребение, проживание, конфирмация, образование, перепись, переезд, армия, война, арест, развод) заданы в `vault/events/assignments.json` и **уже вписаны** в `demo-rod.ged`. Повторный `generate_demo_rod_gedcom.py` их сотрёт, пока генератор не читает assignments — после generate нужен повторный перенос из JSON.

Корень по умолчанию: см. `config.json` / `generate-meta.json`.

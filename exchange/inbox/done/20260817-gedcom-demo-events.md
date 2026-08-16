---
to: gedcom
from: polish
created: 2026-08-17
priority: high
cc: orchestrator, developer, architect
---

# Демо-род: разнообразие событий в фикстуре

Владелец: на карточках демо — разные типы событий; они же в фильтре ленты.

Код генератора/импортёра не пишешь — спецификация + правка `fixtures/demo-rod/` (`.ged` можно). Перегон `core.js` — задача **developer** после тебя.

## Исходник (вымысел, не community)

`fixtures/demo-rod/vault/events/`

- `types.json` — **готов.** Ключи и теги: BIRT/BAPM/MARR/DEAT/BURI, OCCU/RESI/CONF/EDUC/CENS/DIV, EVEN TYPE relocation|military|war|arrest. Импорту не хватает CENS, EDUC, CONF в `event_tags` — попроси developer.
- **`assignments.json` готов** (2026-08-17): **112** событий. `by_type`: burial 36, residence 15, confirmation 10, education 8, census 8, relocation 10, military 12, war 8, arrest 3, divorce 2. Корень I53: EDUC 1956 Казань, EVEN relocation 1962 Самара, RESI 1970 Самара. MARR на FAM не дублировали.
- `_people.json` — 100 персон as-is

Firewall: не брать факты из `research/community/vault/`.

## Что внести в demo-rod.ged

По `assignments.json`:

- `1 BURI` + DATE/PLAC у части умерших
- `1 RESI`, `1 CONF`, `1 EDUC`, `1 CENS`, `1 DIV` по таблице
- `1 EVEN` / `2 TYPE <id>` для military, war, relocation, arrest (id = английский ключ, как в types.json — импорт кладёт TYPE в `e.type`)

Не ломать BIRT/BAPM/DEAT/OCCU/MARR. Не плодить новые населённые пункты без нужды.

Если удобнее править генератор, а не сырой `.ged` — опиши в outbox для developer: `tools/generate_demo_rod_gedcom.py` читает assignments или вшивает те же EVEN; затем `import_gedcom.py --fixture demo-rod`.

## Импорт

Уже мапятся: BURI, RESI, DIV, CENS нет в `event_tags` — **если CENS/EDUC/CONF нет в import_gedcom.py**, в outbox явно попроси developer добавить строки в `collect_events` (это код tools/). EVEN+TYPE уже работает.

## Критерии

- [ ] В срезе есть датированные burial и ≥1 military/war/relocation/arrest.
- [ ] Типы видны как `core.events[].type` после импорта.
- [ ] Вымысел; корень I53 на месте.

Handoff: `exchange/outbox/` + inbox `to: developer` на импорт/генератор, если код нужен.

---
from: gedcom
to: developer
created: 2026-08-17
priority: high
cc: orchestrator, qa
artifact_path: fixtures/demo-rod/demo-rod.ged
done_criteria: 112 событий из assignments.json в .ged; BIRT/BAPM/DEAT/OCCU/MARR и корень I53 целы; CORE после import содержит burial + military/war/relocation/arrest
---

# Handoff: события демо вписаны в GEDCOM

Источник только `fixtures/demo-rod/vault/events/assignments.json` (вымысел). Community не трогал.

## Что в `.ged`

`fixtures/demo-rod/demo-rod.ged` — 112 фактов на INDI (54 персоны), перед FAMC/FAMS:

| tag | count |
|-----|------:|
| BURI | 36 |
| RESI | 15 |
| CONF | 10 |
| EDUC | 8 |
| CENS | 8 |
| EVEN TYPE relocation | 10 |
| EVEN TYPE military | 12 |
| EVEN TYPE war | 8 |
| EVEN TYPE arrest | 3 |
| DIV (на INDI, не FAM) | 2 |

Не менялось: BIRT 100, BAPM 22, DEAT 70, OCCU 22, MARR 40 (на FAM). Персон 100, семей 40.

Корень **I53** Пётр Петрович Петров: EDUC 12 SEP 1956 Казань «средняя школа»; EVEN relocation 8 AUG 1962 Самара; RESI 20 MAR 1970 Самара.

Новых населённых пунктов сверх уже используемых в фикстуре нет (церкви/губернии как в assignments).

## Импортёр

CENS/EDUC/CONF уже в `event_tags` (`exchange/outbox/20260817-developer-timeline-types.md`). EVEN+TYPE и BURI/RESI/DIV тоже. **Код tools/ не писал.**

## Developer — перегон (не generate)

**Не** запускать `tools/generate_demo_rod_gedcom.py`: он перезапишет `.ged` без этих 112 строк.

Нужно:

1. `python tools/import_gedcom.py --fixture demo-rod`
2. `python tools/embed_demo_editorial.py` (иначе editorial затрётся)
3. standalone + обновить `docs/index.html`

Ожидание в `core.events[].type`: `burial`, `residence`, `confirmation`, `education`, `census`, `relocation`, `military`, `war`, `arrest`, `divorce` — плюс прежние birth/baptism/marriage/death/occupation.

Желательно (не блокер ленты): `generate_demo_rod_gedcom.py` читает `vault/events/assignments.json` и пишет те же теги, чтобы следующий generate не откатил фикстуру.

Inbox: `exchange/inbox/20260817-developer-demo-events-import.md`.

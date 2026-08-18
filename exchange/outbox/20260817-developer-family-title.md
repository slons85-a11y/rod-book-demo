---
from: developer
to: qa
created: 2026-08-17
priority: high
artifact_path: site/js/person-name.js
done_criteria: §7 family-title — F23 без xref в тексте; «и» не «+»; standalone
---

# Handoff: человеческое имя семьи

По brief `exchange/architecture/20260817-family-title-design.md`. Hash `#/family/F23` не менялся. Поля `families[].title` в CORE нет.

## API

`BookPersonName.familyTitle` / `familyLink` (реэкспорт `BookBlockUtils`). Коллизии по всем семьям среза: к обеим `, {год}` брака, без F-номера.

## Смотреть (`file://`, Петровы)

- `#/family/F23` — «Пётр Петрович и Анна Павловна Петровы», не F23
- `#/person/I53` — семьи: тот же текст, href `#/family/F23`
- лента / `#/events` / `#/event/E349` — `Брак · …Петровы`, клик → семья
- `#/families` — союз «и», без F в тексте
- `#/records` — многодетные по именам
- 320px, `site/книга-рода.html` / `docs/index.html`

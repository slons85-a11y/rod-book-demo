# Замечания для агента polish

Пишите пункты списком. Агент отмечает выполненное `[x]`.

## Открытые

- [ ] Списки событий везде по дате (не порядок файла). Architect: `exchange/inbox/20260818-architect-event-list-chrono.md`
- [ ] Community-чат → UX карточки человека (пары событий, био, фото, тон снимка): `exchange/notes/20260817-community-ux.md` / inbox `20260817-polish-community-ux.md`
- [ ] Показ биографий на `#/person` (`editorial_person`): `exchange/inbox/20260817-architect-editorial-bios.md`
- [ ] Лента: разнообразие событий в демо + порядок core-типов + мультивыбор. Vault: `fixtures/demo-rod/vault/events/`. Architect: `exchange/inbox/20260817-architect-timeline-types.md`. Gedcom: `exchange/inbox/20260817-gedcom-demo-events.md`
- [ ] Лента/события: сортировка старые↔новые (дефолт старые); визуал ленты — год, ось, без горизонтальных черт. Architect: `exchange/inbox/20260817-architect-timeline-flow.md`
- [ ] Списки: круглое фото слева от названия (люди / места / церкви); в семьях оба супруга. Architect: `exchange/inbox/20260818-architect-list-avatars.md`
- [x] Семья: название из супругов, не «Семья F23»; брак без person_id — не «Брак · —» (владелец 2026-08-18). QA: `exchange/inbox/20260817-qa-family-title.md`
- [ ] Телефон: рамки вылезают за экран (в т.ч. «Корень» на древе); карточки древа не уменьшаются. Аудит → architect: `exchange/inbox/20260816-architect-mobile-layout.md`

## Сделано

- [x] Даты должны быть на русском (GEDCOM `18 DEC 1891` → «18 декабря 1891»)
- [x] Названия событий локализовать (`birth` → «Рождение», `death` → «Смерть», `occupation` → «Занятие»)
- [x] 50 биографий демо-рода в `fixtures/demo-rod/vault/` (не community-vault)
- [x] Исходники событий демо: `fixtures/demo-rod/vault/events/` (`types.json` + 112 в `assignments.json`)
- [x] Рисованные заглушки фото: `fixtures/demo-rod/media/placeholders/` (person-m/f, place, church)

# UX из community-чата (обезличено) — 2026-08-17

Для агента **polish**: собрать патч-запросы. Код не писать. Имена и рода из чата **не** тащить в `site/` / demo-rod.

Источник: `exchange/research/community/20260815-product-implications.md`, vault только для памяти (не копировать ФИО в ТЗ developer).

Сводка-задача: `exchange/inbox/20260817-polish-community-ux.md`.

## Открытые (этот пакет)

- [ ] `#/person`: пары событий рождение+крещение, смерть+погребение
- [ ] `#/person`: опциональная биография, длинное — «читать дальше» — тексты: `fixtures/demo-rod/vault/`; UI → architect `exchange/inbox/20260817-architect-editorial-bios.md`
- [ ] `#/person`: фото, если есть в сборке; пока слот + рисованные заглушки. Architect: `exchange/inbox/20260817-architect-card-photos.md`. Ассеты: `fixtures/demo-rod/media/placeholders/`
- [ ] Карточка / события: пометка «спорно / описка» если поле есть
- [ ] Главная: тон «снимок для родственников», не редактор; повторная сборка из нового GEDCOM; не ждать конца всего поиска
- [ ] Две аудитории: себе полный граф (не выкидывать); родственникам — прямые / мало персон с рассказом. Переключатели прямые / кровные / все → tree-viz + architect; дефолт hourglass
- [ ] `#/timeline`: разнообразие типов на карточках; в фильтре сначала рождение/крещение/брак/смерть/погребение; несколько типов сразу. Данные `fixtures/demo-rod/vault/events/`. UI `exchange/inbox/20260817-architect-timeline-types.md`. Фикстура `exchange/inbox/20260817-gedcom-demo-events.md`
- [ ] `#/timeline` + `#/events`: сортировка старые/новые; лента — только год, поток без горизонтальных линий. `exchange/inbox/20260817-architect-timeline-flow.md`

## Не делать

- Редактор дерева в браузере
- Соцсеть / комментарии как в чате
- Гигантский чужой GEDCOM в демо
- Новый block id / смена цен (это catalog)
- Печать, плотность бумаги, видеообзор разворотов (не экран прототипа)

## Сделано

- [x] Тексты биографий демо-рода: 50 файлов в `fixtures/demo-rod/vault/people/` (UI ещё нет)
- [x] Каталог и раскладка событий: `fixtures/demo-rod/vault/events/` (types + 112 assignments; в GEDCOM/UI ещё нет)
- [x] Рисованные заглушки фото: `fixtures/demo-rod/media/placeholders/`

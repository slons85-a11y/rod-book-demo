---
from: map
to: architect
date: 2026-08-17
artifact_path: exchange/research/map/20260817-tz-map-readability.md
done_criteria: два brief в exchange/architecture/ — сначала читаемость R1–R6, затем дуги G9 (тумблер default off); без кода; developer не в обход brief; дуги не раньше читаемости в очереди кода; QA UI атласа не подменять
---

# Handoff: ТЗ читаемости `#/map` и дуг G9

Исследование и ТЗ готовы. Код не писался. UI атласа уже в `site/` (клик = выбор, чипы, легенда).

## Артефакты

- ТЗ 1 (первым): `exchange/research/map/20260817-tz-map-readability.md`
- ТЗ 2 (вторым): `exchange/research/map/20260817-tz-map-arcs.md`
- Inbox: `exchange/inbox/20260817-architect-map-readability.md` (выше), `exchange/inbox/20260817-architect-map-arcs.md` (не перебивать читаемость)

## Зачем

После ядра всё ещё охота за точками: слипшиеся подписи, нельзя вернуться к Поволжью после Петербурга, нет списка якорей, камера не едет за кликом. «Куда тянется» — отдельным слоем с тумблером выкл.

## Просьба к architect

1. Brief читаемости `…-map-readability-design.md` по R1–R6.
2. Brief дуг `…-map-arcs-design.md` **после** (или вторым файлом); default «Переезды» = выкл.; очередь developer: R затем A.
3. Не трогать gazetteer, импортёр, `#/tree`, pinch.
4. Не закрывать `qa-map` / `qa-map-ui` этими чеклистами.

A (новые якоря) и G11 не входят. Цены не предлагались. Community в gazetteer не клалось.

# Обменник `exchange/` — одна карта для всех агентов

Читать **сначала это**, потом `STATUS.md` и свою задачу.

## Что это

Единая папка координации агентов **этого** репозитория.  
Не путать с:

| Путь | Это НЕ обменник агентов |
|------|-------------------------|
| `design-catalog/` | витрина тем для заказчика (`design`) |
| `art/` | исходники картинок (`art`), не очередь агентов |
| `exchange/portability/` | брифы для **другого** проекта (`port`), не задачи сюда |
| `research/community/raw/` | сырой чат (вне `exchange/research/…`) |

## Папки и кто пишет

| Путь | Кто пишет | Зачем |
|------|-----------|--------|
| `STATUS.md` | только **orchestrator** | что сейчас в работе (коротко) |
| `inbox/` | orchestrator или handoff «следующему» | **открытые** задачи (`to: роль`) |
| `outbox/` | исполнитель | «я сделал» + ссылка на артефакт |
| `architecture/` | **architect** | tech design / brief |
| `research/<тема>/` | профильные (stats, map, blocks, tree-viz, …) | обзоры и **ТЗ** |
| `notes/` | **polish** (+ владелец) | замечания, не код |
| `qa/` | **qa** | чеклисты и отчёты прогона |
| `orders/` | **catalog** | примеры заказов и quote |
| `contracts/` | orchestrator / architect | JSON-схемы |
| `decisions.md` | architect (+ orchestrator) | ADR |
| `portability/` | **port** | пакеты переноса наружу |
| `inbox/done/` | кто закрыл задачу | архив выполненных inbox (не очередь) |

## Жизненный цикл задачи (обязательно)

```
inbox (to: X)  →  работа в своей зоне  →  outbox (handoff)
                                      →  файл inbox перенести в inbox/done/
                                      →  orchestrator обновит STATUS
```

1. Берёшь **только** файл из `inbox/` где `to:` = твоя роль и файл **не** в `done/`.
2. Артефакт кладёшь в свою зону (`research/…`, `architecture/…`, `site/` только developer, …).
3. Пишешь **короткий** handoff в `outbox/` (`from`, `to`, `artifact_path`, `done_criteria`).
4. **Переносишь** свой inbox-файл в `inbox/done/` (не оставляй «висеть» в inbox).
5. Если нужен следующий агент — **новый** файл в `inbox/` с новым `to:` (или просишь orchestrator). Не считай outbox очередью задач.

`STATUS.md` — ориентир для людей; **источник правды по открытым задачам = `inbox/` минус `done/`**.

## Пайплайн фичи (куда что класть)

```
ТЗ:     exchange/research/<тема>/YYYYMMDD-tz-….md
  ↓
Brief:  exchange/architecture/YYYYMMDD-…-design.md
  ↓
Код:    site/ … (только developer)
  ↓
QA:     exchange/qa/…
```

Handoff на каждом шаге → `outbox/`. Следующий шаг → **новый** `inbox/`.

## Community: два пути — не смешивать

| Что | Куда |
|-----|------|
| Сырой export чата | `research/community/raw/` (gitignore) |
| ETHICS, patterns, implications | `exchange/research/community/` |
| Obsidian vault исследования | `research/community/vault/` |

## Частые ошибки

- Искать «свою» задачу в `outbox/` — там результаты, не очередь.
- Писать ТЗ в `architecture/` или brief в `research/` — зоны разные.
- Править `STATUS.md` не будучи orchestrator.
- Считать `portability` заменой inbox между агентами здесь.
- Оставлять выполненное в `inbox/` → все думают, что работа ещё открыта.

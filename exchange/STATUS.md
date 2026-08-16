# STATUS

**Спринт:** агент `map` + открытая очередь ниже  
**Владелец:** orchestrator  
**Обновлено:** 2026-08-16 (вечер)

## Сначала всем агентам

Прочитать **[`exchange/README.md`](README.md)** — карта папок, inbox vs outbox, куда класть ТЗ/brief.

## Политика

Код пишет **только `developer`**. Фичи: ТЗ (`research/`) → brief (`architecture/`) → код → `qa`.

## Открытая очередь (ориентир; правда = `inbox/` с `to:`)

Проверьте файлы в `exchange/inbox/` (не в `done/`), где `to:` = ваша роль. Сейчас ожидаются в работе / ждут исполнения:

| Роль | Задача (файл inbox) |
|------|---------------------|
| qa | `20260816-qa-stats.md` |
| developer | `20260816-developer-map.md` |
| developer | `20260816-developer-records.md` (позже) |
| developer | `20260816-developer-churches.md` (low) |
| catalog | `20260816-catalog-stats-effort.md`, `…-map-effort.md`, `…-records-notes.md` |
| blocks | `20260816-blocks-paths-media-tz.md` |
| tree-viz | `20260816-tree-viz-paths-tz.md` |
| map | `20260816-map-zone-bootstrap.md` (новая роль) |

Сданные handoff смотрите в `outbox/` — **это не очередь**. После выполнения inbox-файл переносите в `inbox/done/`.

## Демо

- Локально: `site/index.html` или `site/книга-рода.html`
- **Ссылка для ВК / iPhone:** https://slons85-a11y.github.io/rod-book-demo/  
  (репо https://github.com/slons85-a11y/rod-book-demo , Pages из `docs/`)
- Lookbook: `design-catalog/chooser/index.html`

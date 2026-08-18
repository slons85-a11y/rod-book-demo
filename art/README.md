# Art — картинки книги рода

Агент **`art`**: генерирует иллюстрации. Код не пишет.

Не путать с **`design`** (`design-catalog/` — выбор темы заказчиком).

## Канон файлов

| Путь | Кто пишет | Зачем |
|------|-----------|--------|
| `art/placeholders/` | art | исходник заглушек |
| `art/briefs/` | art | промпты и приёмка |
| `art/map/` | art | подложка схемы `#/map` |
| `fixtures/demo-rod/media/` | art | копия для демо-фикстуры |
| `site/media/` | **developer** | runtime `file://` и standalone |

## Сейчас в продукте

Слоты на карточках: `person-m.png`, `person-f.png`, `place.png`, `church.png`.  
Канон (2026-08-17): книжная акварель в `art/placeholders/`, копия в `fixtures/demo-rod/media/placeholders/`.  
Runtime `site/media/placeholders/` копирует **developer** (сжать + standalone). Brief: `art/briefs/20260817-placeholders.md`.

Подложка карты (2026-08-18): `art/map/map-backdrop-eu-ru-19c.svg` (+ PNG). В `site/media/map/` копирует developer по `exchange/architecture/20260818-map-backdrop-design.md`.

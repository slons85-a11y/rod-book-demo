# Demo-заказ: Kennedy proto

**Файл заказа:** [demo-kennedy-proto.order.json](demo-kennedy-proto.order.json) · зеркало `site/order.json`  
**Фикстура:** Kennedy, корень `I104` (JFK), срез 100 персон  
**Сайт:** открыть `site/index.html` через `file://`

## Блоки

- base: `base_bundle`, `home`, `people_index`, `person_card`, `search`
- addons: `families`, `tree`, `timeline`, `stats`

## Quote

**Итого: 48 000 ₽** (оценка каталога, ~14 ч)

| Блок | ₽ | ч |
|------|---|---|
| Базовый пакет | 25 000 | 6 |
| Семьи | 5 000 | 1 |
| Древо | 8 000 | 2 |
| Лента | 7 000 | 2 |
| Статистика | 3 000 | 0.5 |
| Атомы base (home/people/…) | 0 | учтены в bundle |

Полный JSON: [demo-kennedy-proto.quote.json](demo-kennedy-proto.quote.json)

## Как менять состав

1. Править `site/order.json` и синхронно `site/order.js` (для `file://`).
2. `python tools/quote_order.py --order site/order.json --md exchange/orders/demo-kennedy-proto.md`
3. Обновить nav: пункты берутся из включённых id + `site/js/catalog-nav.js`.

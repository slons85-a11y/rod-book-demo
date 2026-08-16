# Demo-заказ: Род Петровых

**Фикстура:** `demo-rod` (кириллица, вымышленный род)  
**Корень:** `I53` — Пётр Петрович Петров  
**Сайт:** `site/index.html` через `file://`

## Блоки

base + families + tree + timeline + events + places + stats

## Quote

**Итого: 58 000 ₽** (~16.5 ч по каталогу)

См. [demo-rod-proto.quote.json](demo-rod-proto.quote.json)

## Пересборка

```text
python tools/generate_demo_rod_gedcom.py
python tools/import_gedcom.py --fixture demo-rod
python tools/quote_order.py --order site/order.json --md exchange/orders/demo-rod-proto.md
```

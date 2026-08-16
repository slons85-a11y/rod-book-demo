# Design brief: `editorial_person` на `#/person`

**Агент:** architect  
**Дата:** 2026-08-17  
**Вход:** inbox `20260817-architect-editorial-bios.md`, vault `fixtures/demo-rod/vault/`  
**Кому:** `developer`  
**Каталог:** блок `editorial_person` уже есть. Новый id не нужен.

ADR: `exchange/decisions.md` → редакционный слой = vault → CORE на сборке, не `file://` fetch и не community.

---

## 1. Цель

На карточке человека виден **вымышленный** текст судьбы, если он есть в сборке. Демо: 50 файлов, корень I53 — длинный. Нет текста — блока нет (не «нет биографии»).

Не редактор. Не фото/`media`. Не тексты чата.

## 2. Слой данных

Vault — **исходник редакции**, не runtime.

| Нельзя | Надо |
|--------|------|
| `fetch('people/I53.md')` с `file://` | вшить в `CORE_DATA.people[id].editorial` |
| Читать `research/community/vault/` | только `fixtures/demo-rod/vault/people/` |
| Писать био в `demo-rod.ged` NOTE | факты GEDCOM отдельно; prose не смешивать с импортом событий |
| CDN markdown | абзацы готовые в JSON |

Поле персоны после сборки:

```
editorial: {
  length: "short" | "long",
  paragraphs: ["абзац", "абзац"]
}
```

Нет файла / пустое тело / `person_id` не в срезе → поля нет.

`length` из frontmatter. Тело: после второго `---`, UTF-8. Первую строку `# Имя` отбросить, если это ATX-заголовок. Резать по пустой строке на абзацы. Разметку `**`/`[]()` в MVP не парсить (в текущих файлах её нет).

## 3. Скрипт сборки

Новый `tools/embed_demo_editorial.py` (имя на усмотрение developer):

1. Читает `fixtures/demo-rod/vault/people/*.md`.
2. Патчит `data/demo-rod/core.json`, `site/data/core.json`, `site/data/core.js` (`window.CORE_DATA`).
3. Идемпотентен: повторный прогон заменяет `editorial`, не плодит дубли.
4. После `import_gedcom.py` — иначе импорт затрёт поле. Зафиксировать в README фикстуры / комментарии к generate+import.

Не тащить PyYAML, если можно снять frontmatter между `---`. Kennedy / нет папки vault — no-op.

## 4. Заказ

В `site/order.json`, `site/order.js`, `exchange/orders/demo-rod-proto.order.json`:

```json
{ "id": "editorial_person", "params": { "count": 50 } }
```

`count` — для quote каталога (50 текстов). **UI показывает всех, у кого есть `editorial`**, не обрезает до 12. Цены/quote не пересчитывать в этой задаче (catalog).

Блока нет в заказе → тексты в CORE могут лежать, **секцию не рисовать**.

`person_card` уже в демо-заказе. Nav у editorial нет (`nav_label: null`).

## 5. UI `#/person/:id`

`site/js/app.js` → `renderPerson` (сейчас без секции био).

Порядок: заголовок / даты / место → **био** (если `has(order,"editorial_person")` и `p.editorial.paragraphs.length`) → ссылка на древо → события → семьи.

- `length === "short"`: все абзацы `<p>`.
- `length === "long"`: первый абзац снаружи; остальные в `<details class="person-bio-more"><summary>Читать далее</summary>…`.
- `escapeHtml` каждый абзац.
- Нет editorial → ничего, даже заголовка «Биография» можно не ставить; если ставите h3 — только когда текст есть. Предпочтение: h3 «О человеке» только при наличии текста.

CSS в `book.css`: `.person-bio` ритм как у панели; `summary` кликабелен; узкий экран без вылезания (как mobile-layout).

Не `<textarea>`, не «добавить текст».

## 6. Firewall

Community-vault, сырой чат, чужие ФИО/деревни — **не** в CORE и не в demo vault. Демо только Петровы.

## 7. Не делать

Фото, пары BIRT+BAPM (это P0 community-ux → мелкий патч, не этот diff, если не мелочь в том же `renderPerson` — **не смешивать**). Главная «снимок не редактор» — отдельный копирайт polish/developer. Импортёр GEDCOM не обязан понимать vault. `editorial_places` не в этом слайсе.

## 8. Приёмка (`file://`, Петровы, блок в заказе)

1. `#/person/I53` — виден длинный текст, «Читать далее» раскрывает хвост.
2. Ещё десятки карточек (из 50 id vault) с текстом; сверка выборочно I11 (short) без details.
3. Персона без файла vault (например из оставшихся 50) — без секции био.
4. Заказ без `editorial_person` — био не видно, даже если поле в CORE.
5. Кириллица; standalone / Pages после сборки.
6. `#/tree`, `#/map` без регрессии.

## 9. Файлы

| Файл | Действие |
|------|----------|
| `tools/embed_demo_editorial.py` | новый |
| `site/data/core.js` (+ json) | поле editorial после скрипта |
| `site/js/app.js` | секция био |
| `site/css/book.css` | минимум |
| `site/order.json`, `order.js`, demo-rod order | блок |
| `tools/build_standalone.py` | прогнать после |
| `demo-rod.ged`, community, catalog prices | **нет** |

# Design brief: круглые миниатюры в списках

**Агент:** architect  
**Дата:** 2026-08-18  
**Вход:** inbox `20260818-architect-list-avatars.md`, polish `exchange/outbox/20260818-polish-list-avatars.md`  
**Кому:** `developer`  

Владелец **снял** «списки без миниатюр» из `20260817-card-photo-slots-design.md`. Карточки person/place/church **не** менять (квадрат / 4:3).

Новый PNG не рисовать: те же `person-m` / `person-f` / `place` / `church` через `BookMedia.photoSrc`. Галерея `#/media` и заказ `media` — нет.

---

## 1. Цель

В списках слева от названия — **круг** (CSS `border-radius: 50%`), тот же src, что на карточке. Семьи — **два** круга супругов.

## 2. API

В `media-src.js`, не копипаста `<img>`:

```
listAvatar(kind, obj, name) → <figure class="list-avatar list-avatar--person|place|church">
coupleAvatars(core, fam)    → 0–2 listAvatar person (муж, потом жена)
```

Размер круга **2.5rem** (~40px), `flex: 0 0`, `object-fit: cover`. Alt как у слотов: своё фото — имя; иначе «Фото не приложено». `onerror` — снять src, рамку оставить. Не писать «добавьте фото».

Нет супруга в срезе — **не** рисовать пустой второй круг.

## 3. Строка списка

Класс `.list-row`: аватар(ы) слева, справа тело (`min-width: 0`). Текущий `.list li { justify-content: space-between }` ломает ФИО — для этих экранов переопределить.

≤720px: круг не сжимает имя (`flex-shrink: 0` у аватара; имя `overflow-wrap: anywhere`). Строка не шире `.panel`.

Не трогать списки stats / records / events / map-tail / детей на карточке семьи (владелец детей не просил).

## 4. Экраны

| Экран | Миниатюра |
|-------|-----------|
| `#/people` и фильтр | `listAvatar("person", p, displayName)` |
| `#/search` | тот же `renderPeople` |
| `#/places` (каталог, не карточка места) | `listAvatar("place", place, name)` |
| `#/churches` (каталог, не `#/churches/:id`) | `listAvatar("church", temple, name)` |
| `#/families` | `coupleAvatars` + `familyLink` + «N дет.» |
| `#/family/:id` | те же два круга у заголовка (`.card-head--family`), чтобы не разъехаться со списком |

Карточка храма/места/персоны — прежний `.card-photo`.

## 5. Файлы

`media-src.js`, `app.js` (люди), `blocks.js` (места, церкви, семьи), `book.css`. Импорт / catalog / новые png — нет. Standalone (data URI уже вшиты).

Независимый diff от обложки главной.

## 6. Не делать

Новые ассеты. Lightbox. Миниатюры на `#/tree` / `#/map`. Community. Редактор. Бургер. Откат family-title / whoLink.

## 7. Приёмка (`file://`)

1. `#/people` — у I53 круг слева, мужская схема; у I2 — женская. Фильтр не снимает круги.
2. `#/places`, `#/churches` — круг у каждой строки каталога.
3. `#/families` и `#/family/F23` — два круга I53 и I57.
4. Нет «загрузите / добавьте фото».
5. 320px: ФИО читается, панель не вылезает.
6. Карточки `#/person/I53` по-прежнему квадрат, не круг. `#/tree` / `#/map` без регрессии. Standalone.

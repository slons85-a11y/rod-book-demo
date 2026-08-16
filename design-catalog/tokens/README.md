# Токены оформления

Атомы выбора для заказа. Источник правды — файлы в подпапках.  
`catalog.json` — готовые **направления** (связки из четырёх id).  
Витрина `chooser/` держит снимок тех же данных в JS (без `fetch`, чтобы открывалось через `file://`).

| Слой | Папка | Id |
|------|--------|-----|
| mood | `moods/` | `usadba`, `arhiv`, `albom`, `letopis`, `svetlyi-tom` |
| palette | `palettes/` | `archive-linen`, `manor-ink`, `soviet-album`, `northern-slate`, `lamp-amber`, `salt-paper` |
| typeface | `typefaces/` | `serif-kniga`, `para-usadba`, `sans-spravochnik`, `mashinka-arhiv` |
| density | `densities/` | `vozduh`, `kniga`, `spravochnik` |

Шрифты — системные стеки, интернет не нужен.  
Превью в lookbook — вымышленные подписи, не данные community и не фикстура прототипа.

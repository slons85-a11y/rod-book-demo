/* Снимок токенов для file:// (без fetch). Источник правды — design-catalog/tokens/*.json */
window.DESIGN_CATALOG = {
  version: 1,
  updated: "2026-08-16",
  preview_disclaimer:
    "Вымышленные Ивановы для сравнения оформления. Не прототип Петровых и не данные переписок.",
  directions: [
    {
      id: "dir-usadba",
      title_ru: "Усадебный том",
      when_to_choose: "Дом, достоинство, кремовая бумага и зелёный переплёт.",
      mood_id: "usadba",
      palette_id: "manor-ink",
      typeface_id: "para-usadba",
      density_id: "kniga"
    },
    {
      id: "dir-arhiv",
      title_ru: "Архивная опись",
      when_to_choose: "Документ и картотека: лён, машинка, плотный список.",
      mood_id: "arhiv",
      palette_id: "archive-linen",
      typeface_id: "mashinka-arhiv",
      density_id: "spravochnik"
    },
    {
      id: "dir-albom",
      title_ru: "Альбом поколений",
      when_to_choose: "Домашний альбом: бордо, подписи, книжный набор.",
      mood_id: "albom",
      palette_id: "soviet-album",
      typeface_id: "serif-kniga",
      density_id: "kniga"
    },
    {
      id: "dir-svetlyi",
      title_ru: "Светлая книга",
      when_to_choose: "Современный том без музея: соль, гротеск, воздух.",
      mood_id: "svetlyi-tom",
      palette_id: "salt-paper",
      typeface_id: "sans-spravochnik",
      density_id: "vozduh"
    }
  ],
  moods: [
    {
      id: "usadba",
      title_ru: "Усадьба",
      when_to_choose: "Ощущение дома и длинной тишины: веранда, поколения за одним столом, достоинство без музея.",
      metaphor: "Том с полки в кабинете, не каталог выставки."
    },
    {
      id: "arhiv",
      title_ru: "Архив",
      when_to_choose: "Бумага, штамп, аккуратные руки. Книга как опись рода: доверие к документу важнее «красоты обложки».",
      metaphor: "Папка в читальном зале, не подарочный альбом."
    },
    {
      id: "albom",
      title_ru: "Семейный альбом",
      when_to_choose: "Подписи под снимками, уголки, чуть выцветшие поля. Ближе к домашнему альбому второй половины XX века.",
      metaphor: "Альбом на коленях, не витрина."
    },
    {
      id: "letopis",
      title_ru: "Летопись",
      when_to_choose: "От века к веку: торжественно и собранно. Для тех, кто говорит «это история рода», а не «семейный сайт».",
      metaphor: "Хроника, набор крупным заголовком, мало украшений."
    },
    {
      id: "svetlyi-tom",
      title_ru: "Светлый том",
      when_to_choose: "Живая семейная книга без музейной пыли и без ностальгии по альбому.",
      metaphor: "Новый том на столе, не архивная коробка."
    }
  ],
  palettes: [
    {
      id: "archive-linen",
      title_ru: "Лён и архив",
      when_to_choose: "Спокойная семейная книга «как бумага»: небелёный лён, чернила, без техно-глянца.",
      css: {
        "--bg": "#f3ead8",
        "--bg2": "#e6d8bf",
        "--ink": "#2c2418",
        "--muted": "#6d6150",
        "--accent": "#7c4a2e",
        "--accent2": "#4f5d4a",
        "--line": "#d2c3a8",
        "--card": "#faf4e8"
      }
    },
    {
      id: "manor-ink",
      title_ru: "Усадебные чернила",
      when_to_choose: "Торжественный том: кремовая бумага, тёмно-зелёный переплёт, тусклое золото тиснения.",
      css: {
        "--bg": "#f4ecda",
        "--bg2": "#e5d8bc",
        "--ink": "#172016",
        "--muted": "#58614f",
        "--accent": "#1c3828",
        "--accent2": "#a8843a",
        "--line": "#d0c3a6",
        "--card": "#fbf4e4"
      }
    },
    {
      id: "soviet-album",
      title_ru: "Советский альбом",
      when_to_choose: "Книга как фотоальбом с уголками: выцветшая бордовая обложка, серо-бежевые поля.",
      css: {
        "--bg": "#ebe6de",
        "--bg2": "#dcd4c8",
        "--ink": "#2b2323",
        "--muted": "#6a605c",
        "--accent": "#7a3034",
        "--accent2": "#4a5560",
        "--line": "#c9bfb3",
        "--card": "#f6f2ec"
      }
    },
    {
      id: "northern-slate",
      title_ru: "Северный сланец",
      when_to_choose: "Строгая светлая книга: графит, музейная стена, один медный акцент.",
      css: {
        "--bg": "#f1f2f4",
        "--bg2": "#e3e5e9",
        "--ink": "#1b1e24",
        "--muted": "#5b616a",
        "--accent": "#3a4e66",
        "--accent2": "#8a5a3c",
        "--line": "#cbd0d6",
        "--card": "#fbfbfc"
      }
    },
    {
      id: "lamp-amber",
      title_ru: "Лампа и янтарь",
      when_to_choose: "Вечернее чтение: янтарь лампы, орех стола, тёплые поля.",
      css: {
        "--bg": "#f6edd8",
        "--bg2": "#e8d4b4",
        "--ink": "#2a1a10",
        "--muted": "#6e5740",
        "--accent": "#c06e22",
        "--accent2": "#6a3820",
        "--line": "#dcc6a4",
        "--card": "#fff6e6"
      }
    },
    {
      id: "salt-paper",
      title_ru: "Соль и бумага",
      when_to_choose: "Современный светлый том: почти белая бумага, выцветшее море, спокойный текст.",
      css: {
        "--bg": "#f6f5f0",
        "--bg2": "#eceae3",
        "--ink": "#221f18",
        "--muted": "#68665e",
        "--accent": "#3a686c",
        "--accent2": "#8a6a48",
        "--line": "#d6d3ca",
        "--card": "#fffcf7"
      }
    }
  ],
  typefaces: [
    {
      id: "serif-kniga",
      title_ru: "Книжная антиква",
      when_to_choose: "Вся книга набирается антиквой, как том с полки.",
      css: {
        "--font-display": "Cambria, Georgia, \"Times New Roman\", Times, serif",
        "--font-body": "Cambria, Georgia, \"Times New Roman\", Times, serif"
      }
    },
    {
      id: "para-usadba",
      title_ru: "Усадебная пара",
      when_to_choose: "Торжественный заголовок антиквой и спокойный текст гротеском.",
      css: {
        "--font-display": "\"Palatino Linotype\", Palatino, \"Book Antiqua\", Constantia, Georgia, serif",
        "--font-body": "\"Segoe UI\", Calibri, Tahoma, sans-serif"
      }
    },
    {
      id: "sans-spravochnik",
      title_ru: "Справочный гротеск",
      when_to_choose: "Современный ясный набор без театральной антиквы.",
      css: {
        "--font-display": "\"Segoe UI\", Calibri, Tahoma, sans-serif",
        "--font-body": "\"Segoe UI\", Calibri, Tahoma, sans-serif"
      }
    },
    {
      id: "mashinka-arhiv",
      title_ru: "Машинка и архив",
      when_to_choose: "Заголовок — антиква; даты и места — как картотека.",
      css: {
        "--font-display": "Constantia, Cambria, Georgia, serif",
        "--font-body": "Georgia, Cambria, \"Times New Roman\", serif",
        "--font-meta": "Consolas, \"Courier New\", monospace"
      }
    }
  ],
  densities: [
    {
      id: "vozduh",
      title_ru: "Воздух",
      when_to_choose: "Крупный набор, широкие поля, мало пунктов на экране.",
      css: {
        "--preview-pad": "2.15rem",
        "--preview-title": "2.05rem",
        "--preview-lead": "1.12rem",
        "--preview-gap": "1.25rem",
        "--preview-card-pad": "1.15rem",
        "--preview-list": "1.02rem",
        "--preview-meta": "0.82rem"
      }
    },
    {
      id: "kniga",
      title_ru: "Книга",
      when_to_choose: "Обычный книжный ритм. Базовый выбор.",
      css: {
        "--preview-pad": "1.35rem",
        "--preview-title": "1.62rem",
        "--preview-lead": "1.02rem",
        "--preview-gap": "0.85rem",
        "--preview-card-pad": "0.9rem",
        "--preview-list": "0.94rem",
        "--preview-meta": "0.78rem"
      }
    },
    {
      id: "spravochnik",
      title_ru: "Справочник",
      when_to_choose: "Плотные списки, больше имён на экран. Для большого рода.",
      css: {
        "--preview-pad": "0.78rem",
        "--preview-title": "1.28rem",
        "--preview-lead": "0.92rem",
        "--preview-gap": "0.45rem",
        "--preview-card-pad": "0.55rem",
        "--preview-list": "0.84rem",
        "--preview-meta": "0.72rem"
      }
    }
  ]
};

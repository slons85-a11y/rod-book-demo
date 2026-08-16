---
from: community-research
to: orchestrator
artifact_path: exchange/research/community/20260815-patterns.md
done_criteria: паспорт корпуса; vault с именными карточками (internal-only) + архетипы; patterns + product-implications без ФИО; сырьё не в site/
date: 2026-08-15
---

# Handoff: срез чата о родовых книгах

Разобран не полный архив, а **два viewport** сохранённой страницы VK IM (~29+29 текстов). Срез 2 — другое окно (тираж второй книги, презентация, эксперимент владельца), не «больше той же ленты».

Полный архив «Сохранить как» не даёт: виртуализация ВК держит в DOM только видимое. Нужен штатный data-export.

## Артефакты

- Паспорт: `exchange/research/community/20260815-corpus-passport.md`
- Паттерны: `exchange/research/community/20260815-patterns.md`
- Для офера/каталога: `exchange/research/community/20260815-product-implications.md`
- Vault: `research/community/vault/` — **имена внутри vault нужны** (`people/`, `log/`, `mentions/`). На сайт — нет.
- Этика: `exchange/research/community/ETHICS.md` (граница vault vs site)
- Сырьё: `research/community/raw/` (gitignored)

## Firewall

В `fixtures/`, `data/`, `site/` ничего из переписки не копировалось.

## Просьба к orchestrator

1. Не коммитить `research/community/raw/`. Сохранённая SPA может содержать сессию; держать только там.
2. Если нужен полный разбор — положить **штатный** export в `raw/` (прокрученная история), не новое «Сохранить как».
3. Catalog: прочитать implications (язык офера; не путать `records` с архивными делами; вопрос про блок источников). Цены не менялись.
4. Задачу inbox `20260815-community-chat-research.md` по этому срезу можно закрыть; полный корпус — новая задача.

---
from: tree-viz
to: orchestrator
artifact_path: exchange/research/tree-viz/20260815-survey.md
done_criteria: таблица паттернов; 1 основной + 1 запасной; отвергнутые с причиной; MVP-файлы без кода визуализации
date: 2026-08-15
---

# Handoff: обзор графики древа

Исследование завершено, код визуализации не писался.

## Рекомендация

- **Основной прототип:** hourglass (песочные часы) — фокус в центре, предки вверх, потомки вниз, прямоугольные SVG-карточки, pan-zoom, свой IIFE без npm. Совпадает с блоком каталога «Древо предков и потомков» и с текущим `#/tree`.
- **Запасной:** relatives (все родственники от фокуса: + сиблинги и потомки предков) на том же рендерере карточек. Включать, если hourglass на «Петровых» покажется узким.

## Отвергнуть для прототипа

Fan как основной экран (кириллица на дугах), force-граф, полный DAG через dagre/elk, org-chart/`d3.hierarchy`, CDN/Topola-iframe, canvas-only. Pedigree-only — только как режим, не единственный вид.

## Просьба к orchestrator

ADR в `exchange/decisions.md`: принять hourglass как MVP (да/нет) и решить конфликт «графика + список» на `#/tree` (предложение tree-viz: графика сверху, текущий outline не удалять в MVP).

После ADR — задача tree-viz на `site/js/tree-*.js` + `site/css/tree-*.css`; подключение — inbox на **blocks** (контейнер `#tree-viz`) и **engine** (`index.html` + вызов `BookTreeViz.render`).

#!/usr/bin/env python3
"""Quote an order from catalog/blocks.json (+ optional preset)."""

from __future__ import annotations

import argparse
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
CATALOG_PATH = ROOT / "catalog" / "blocks.json"
PRESETS_PATH = ROOT / "catalog" / "presets.json"


def load_json(path: Path) -> dict:
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def index_blocks(catalog: dict) -> dict[str, dict]:
    return {b["id"]: b for b in catalog["blocks"]}


def expand_preset(preset_id: str) -> list[dict]:
    presets = load_json(PRESETS_PATH)["presets"]
    for p in presets:
        if p["id"] == preset_id:
            return list(p["blocks"])
    raise SystemExit(f"Unknown preset: {preset_id}")


def ensure_dependencies(selected: list[dict], by_id: dict[str, dict]) -> list[dict]:
    """Add missing depends_on (once), keeping order stable."""
    have = {b["id"] for b in selected}
    out = list(selected)
    changed = True
    while changed:
        changed = False
        for item in list(out):
            spec = by_id.get(item["id"])
            if not spec:
                raise SystemExit(f"Unknown block: {item['id']}")
            for dep in spec.get("depends_on") or []:
                if dep not in have:
                    out.insert(0, {"id": dep})
                    have.add(dep)
                    changed = True
    # dedupe preserving first occurrence
    seen = set()
    deduped = []
    for item in out:
        if item["id"] in seen:
            # merge params if later entry has them
            if item.get("params"):
                for d in deduped:
                    if d["id"] == item["id"]:
                        d.setdefault("params", {}).update(item["params"])
            continue
        seen.add(item["id"])
        deduped.append(item)
    return deduped


def line_amount(spec: dict, params: dict | None) -> tuple[float, float, str]:
    params = params or {}
    price = float(spec["price_rub"])
    hours = float(spec["effort_hours"])
    note = ""
    if spec["tier"] == "editorial":
        count = int(params.get("count", (spec.get("param_schema") or {}).get("count", {}).get("default", 1)))
        price *= count
        hours *= count
        note = f"x {count}"
    return price, hours, note


def quote_blocks(blocks: list[dict], by_id: dict[str, dict]) -> dict:
    blocks = ensure_dependencies(blocks, by_id)
    lines = []
    total = 0.0
    hours_total = 0.0
    for item in blocks:
        spec = by_id[item["id"]]
        amount, hours, note = line_amount(spec, item.get("params"))
        # skip zero-priced base atoms when base_bundle is present (still list them as 0 for transparency)
        lines.append(
            {
                "block_id": spec["id"],
                "title": spec["title"],
                "amount_rub": amount,
                "effort_hours": hours,
                "note": note,
            }
        )
        total += amount
        hours_total += hours
    return {
        "currency": "RUB",
        "total_rub": total,
        "effort_hours_total": round(hours_total, 2),
        "lines": lines,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Quote genealogy book order")
    parser.add_argument("--preset", help="Preset id: starter|standard|heritage")
    parser.add_argument("--order", type=Path, help="Path to order JSON")
    parser.add_argument("--blocks", nargs="*", help="Block ids (alternative to --order/--preset)")
    parser.add_argument("--out", type=Path, help="Write quote JSON here")
    parser.add_argument("--md", type=Path, help="Write markdown summary here")
    args = parser.parse_args()

    catalog = load_json(CATALOG_PATH)
    by_id = index_blocks(catalog)

    if args.order:
        order = load_json(args.order)
        blocks = order.get("blocks") or []
        if order.get("preset") and not blocks:
            blocks = expand_preset(order["preset"])
    elif args.preset:
        blocks = expand_preset(args.preset)
    elif args.blocks:
        blocks = [{"id": b} for b in args.blocks]
    else:
        parser.error("Provide --preset, --order, or --blocks")

    q = quote_blocks(blocks, by_id)

    text = json.dumps(q, ensure_ascii=False, indent=2)
    try:
        print(text)
    except UnicodeEncodeError:
        print(json.dumps(q, ensure_ascii=True, indent=2))

    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(text + "\n", encoding="utf-8")

    if args.md:
        lines = [
            f"# Quote",
            "",
            f"**Итого:** {int(q['total_rub']):,} ₽".replace(",", " "),
            f"**Трудозатраты (оценка):** {q['effort_hours_total']} ч",
            "",
            "| Блок | Сумма ₽ | Часы | Примечание |",
            "|------|---------|------|------------|",
        ]
        for line in q["lines"]:
            lines.append(
                f"| {line['title']} (`{line['block_id']}`) | {int(line['amount_rub'])} | {line['effort_hours']} | {line.get('note') or ''} |"
            )
        args.md.parent.mkdir(parents=True, exist_ok=True)
        args.md.write_text("\n".join(lines) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()

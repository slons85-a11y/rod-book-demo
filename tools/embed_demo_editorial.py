#!/usr/bin/env python3
"""Embed demo-rod vault bios into CORE_DATA.people[].editorial.

Run AFTER tools/import_gedcom.py — import overwrites core and would drop this field.
Does not read research/community/vault/. No PyYAML. Kennedy / missing vault → no-op.
"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def parse_frontmatter(text: str) -> tuple[dict[str, str], str]:
    raw = text.lstrip("\ufeff")
    if not raw.startswith("---"):
        return {}, raw
    rest = raw[3:]
    if rest.startswith("\r\n"):
        rest = rest[2:]
    elif rest.startswith("\n"):
        rest = rest[1:]
    m = re.search(r"\n---\s*\n", rest)
    if not m:
        return {}, raw
    fm_raw = rest[: m.start()]
    body = rest[m.end() :]
    meta: dict[str, str] = {}
    for line in fm_raw.splitlines():
        if ":" not in line:
            continue
        key, val = line.split(":", 1)
        meta[key.strip()] = val.strip()
    return meta, body


def split_long_paragraph(text: str) -> list[str]:
    sentences = [s.strip() for s in re.split(r"(?<=\.)\s+", text.strip()) if s.strip()]
    if len(sentences) < 2:
        return [text.strip()]
    mid = max(1, len(sentences) // 2)
    first = " ".join(sentences[:mid])
    rest = " ".join(sentences[mid:])
    return [first, rest] if rest else [first]


def paragraphs_from_body(body: str, length: str) -> list[str]:
    lines = body.strip().splitlines()
    if lines and re.match(r"^#\s+", lines[0]):
        lines = lines[1:]
    text = "\n".join(lines).strip()
    if not text:
        return []
    paras = [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]
    if length == "long" and len(paras) == 1:
        paras = split_long_paragraph(paras[0])
    return paras


def load_vault(people_dir: Path) -> dict[str, dict]:
    out: dict[str, dict] = {}
    for path in sorted(people_dir.glob("*.md")):
        meta, body = parse_frontmatter(path.read_text(encoding="utf-8"))
        pid = (meta.get("person_id") or path.stem).strip()
        length = meta.get("length") or "short"
        if length not in ("short", "long"):
            length = "short"
        paras = paragraphs_from_body(body, length)
        if not pid or not paras:
            continue
        out[pid] = {"length": length, "paragraphs": paras}
    return out


def people_map(core: dict) -> dict:
    raw = core.get("people") or {}
    if isinstance(raw, list):
        mapped = {p["id"]: p for p in raw if isinstance(p, dict) and p.get("id")}
        core["people"] = mapped
        return mapped
    return raw


def write_core(core: dict, fixture: str) -> list[str]:
    payload = json.dumps(core, ensure_ascii=False, indent=2)
    written = []
    data_json = ROOT / "data" / fixture / "core.json"
    site_data = ROOT / "site" / "data"
    data_json.parent.mkdir(parents=True, exist_ok=True)
    site_data.mkdir(parents=True, exist_ok=True)
    for path, text in (
        (data_json, payload + "\n"),
        (site_data / "core.json", payload + "\n"),
        (site_data / "core.js", "window.CORE_DATA = " + payload + ";\n"),
    ):
        path.write_text(text, encoding="utf-8")
        written.append(str(path))
    return written


def read_core(fixture: str) -> dict | None:
    candidates = [
        ROOT / "data" / fixture / "core.json",
        ROOT / "site" / "data" / "core.json",
    ]
    js_path = ROOT / "site" / "data" / "core.js"
    for path in candidates:
        if path.is_file():
            return json.loads(path.read_text(encoding="utf-8"))
    if js_path.is_file():
        text = js_path.read_text(encoding="utf-8")
        text = re.sub(r"^window\.CORE_DATA\s*=\s*", "", text.strip())
        if text.endswith(";"):
            text = text[:-1]
        return json.loads(text)
    return None


def embed(fixture: str) -> dict:
    vault_dir = ROOT / "fixtures" / fixture / "vault" / "people"
    if not vault_dir.is_dir():
        return {"ok": True, "noop": True, "reason": "no vault", "fixture": fixture}

    core = read_core(fixture)
    if core is None:
        return {"ok": False, "error": "no core.json", "fixture": fixture}

    bios = load_vault(vault_dir)
    people = people_map(core)
    applied = 0
    skipped_missing = []
    for person in people.values():
        if isinstance(person, dict):
            person.pop("editorial", None)
    for pid, rec in bios.items():
        person = people.get(pid)
        if not isinstance(person, dict):
            skipped_missing.append(pid)
            continue
        person["editorial"] = rec
        applied += 1

    written = write_core(core, fixture)
    return {
        "ok": True,
        "noop": False,
        "fixture": fixture,
        "vault_files": len(bios),
        "applied": applied,
        "skipped_not_in_slice": skipped_missing,
        "wrote": written,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Embed vault bios into CORE editorial field")
    parser.add_argument("--fixture", default="demo-rod")
    args = parser.parse_args()
    result = embed(args.fixture)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    if not result.get("ok"):
        raise SystemExit(1)


if __name__ == "__main__":
    main()

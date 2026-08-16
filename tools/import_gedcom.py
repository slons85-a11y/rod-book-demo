#!/usr/bin/env python3
"""Import GEDCOM into data/<fixture>/core.json for the offline prototype.

Does not embed editorial vault. After a demo-rod import run:
  python tools/embed_demo_editorial.py
otherwise people[].editorial is wiped.
"""

from __future__ import annotations

import argparse
import json
import re
from collections import defaultdict, deque
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def parse_gedcom(text: str) -> list[tuple[int, str, str]]:
    lines = []
    for raw in text.splitlines():
        if not raw.strip():
            continue
        m = re.match(r"^(\d+)\s+(?:@([^@]+)@\s+)?(\S+)(?:\s+(.*))?$", raw.rstrip())
        if not m:
            continue
        level = int(m.group(1))
        xref = m.group(2)
        tag = m.group(3)
        value = m.group(4) or ""
        lines.append((level, xref or "", tag, value))
    return lines


def records_by_tag(lines: list) -> dict[str, list[list]]:
    """Split into top-level records keyed by tag (INDI, FAM, ...)."""
    records: dict[str, list[list]] = defaultdict(list)
    current = None
    current_tag = None
    for level, xref, tag, value in lines:
        if level == 0:
            if current is not None and current_tag:
                records[current_tag].append(current)
            current_tag = tag
            current = [{"level": 0, "xref": xref, "tag": tag, "value": value, "children": []}]
            stack = [current[0]]
            continue
        if current is None:
            continue
        node = {"level": level, "xref": xref, "tag": tag, "value": value, "children": []}
        while len(stack) > level:
            stack.pop()
        stack[-1]["children"].append(node)
        stack.append(node)
    if current is not None and current_tag:
        records[current_tag].append(current)
    return records


def child_values(node: dict, tag: str) -> list[str]:
    return [c["value"] for c in node.get("children", []) if c["tag"] == tag]


def first_child(node: dict, tag: str) -> dict | None:
    for c in node.get("children", []):
        if c["tag"] == tag:
            return c
    return None


def xref_strip(value: str) -> str:
    m = re.match(r"@([^@]+)@", value.strip())
    return m.group(1) if m else value.strip()


def parse_name(value: str) -> dict:
    # GEDCOM: Given /Surname/ suffix
    m = re.match(r"^(.*?)\s*/([^/]*)/\s*(.*)$", value)
    if m:
        given = m.group(1).strip()
        surname = m.group(2).strip()
        suffix = m.group(3).strip()
        display = " ".join(x for x in [given, surname, suffix] if x)
        return {"display": display or value, "given": given, "surname": surname, "suffix": suffix}
    return {"display": value.strip(), "given": value.strip(), "surname": "", "suffix": ""}


def collect_events(node: dict) -> list[dict]:
    event_tags = {
        "BIRT": "birth",
        "DEAT": "death",
        "BAPM": "baptism",
        "CHR": "christening",
        "BURI": "burial",
        "MARR": "marriage",
        "DIV": "divorce",
        "EVEN": "event",
        "OCCU": "occupation",
        "RESI": "residence",
        "CONF": "confirmation",
        "EDUC": "education",
        "CENS": "census",
    }
    events = []
    for c in node.get("children", []):
        if c["tag"] not in event_tags:
            continue
        date = ""
        place = ""
        typ = event_tags[c["tag"]]
        if c["tag"] == "EVEN":
            t = first_child(c, "TYPE")
            if t:
                typ = t["value"] or typ
        d = first_child(c, "DATE")
        p = first_child(c, "PLAC")
        if d:
            date = d["value"]
        if p:
            place = p["value"]
        if c["value"] and c["tag"] == "OCCU":
            typ = "occupation"
        events.append({"type": typ, "date": date, "place": place, "value": c["value"]})
    return events


def build_people_families(indi_recs: list, fam_recs: list) -> tuple[dict, dict]:
    people = {}
    for rec in indi_recs:
        root = rec[0]
        pid = root["xref"]
        if not pid:
            continue
        name_node = first_child(root, "NAME")
        name = parse_name(name_node["value"]) if name_node else {"display": pid, "given": "", "surname": "", "suffix": ""}
        sex = (first_child(root, "SEX") or {}).get("value", "U")
        famc = [xref_strip(v) for v in child_values(root, "FAMC")]
        fams = [xref_strip(v) for v in child_values(root, "FAMS")]
        events = collect_events(root)
        birth = next((e for e in events if e["type"] == "birth"), None)
        death = next((e for e in events if e["type"] == "death"), None)
        people[pid] = {
            "id": pid,
            "name": name["display"],
            "given": name["given"],
            "surname": name["surname"],
            "sex": sex,
            "birth_date": birth["date"] if birth else "",
            "birth_place": birth["place"] if birth else "",
            "death_date": death["date"] if death else "",
            "death_place": death["place"] if death else "",
            "famc": famc,
            "fams": fams,
            "events": events,
        }

    families = {}
    for rec in fam_recs:
        root = rec[0]
        fid = root["xref"]
        if not fid:
            continue
        husb = first_child(root, "HUSB")
        wife = first_child(root, "WIFE")
        children = [xref_strip(v) for v in child_values(root, "CHIL")]
        events = collect_events(root)
        families[fid] = {
            "id": fid,
            "husb": xref_strip(husb["value"]) if husb else None,
            "wife": xref_strip(wife["value"]) if wife else None,
            "children": children,
            "events": events,
        }
    enrich_maiden_surnames(people, families)
    return people, families


def feminine_surname(surname: str) -> str:
    s = (surname or "").strip()
    if not s:
        return ""
    low = s.lower()
    if low.endswith(("ская", "цкая", "ова", "ева", "ёва", "ина", "ына", "ая")):
        return s
    if low.endswith("ский"):
        return s[:-4] + "ская"
    if low.endswith("цкий"):
        return s[:-4] + "цкая"
    if low.endswith("ой"):
        return s[:-2] + "ая"
    if low.endswith("ий"):
        return s[:-2] + "ая"
    if low.endswith(("ын", "ин", "ов", "ев", "ёв")):
        return s + "а"
    return s


def enrich_maiden_surnames(people: dict, families: dict) -> None:
    """Девичья фамилия: от отца (ж. форма) или явная при расхождении с фамилией мужа."""
    for p in people.values():
        if p.get("sex") != "F":
            p["maiden_surname"] = ""
            continue
        maiden = ""
        for fid in p.get("famc") or []:
            fam = families.get(fid)
            if not fam or not fam.get("husb"):
                continue
            father = people.get(fam["husb"])
            if father and father.get("surname"):
                maiden = feminine_surname(father["surname"])
                break
        if not maiden:
            for fid in p.get("fams") or []:
                fam = families.get(fid)
                if not fam or not fam.get("husb"):
                    continue
                husb = people.get(fam["husb"])
                if not husb or not husb.get("surname"):
                    continue
                married = feminine_surname(husb["surname"])
                # грубое сравнение без полного surnameKey
                if (p.get("surname") or "").lower().rstrip("ая") != married.lower().rstrip("ая"):
                    if p.get("surname"):
                        maiden = p["surname"]
                break
        p["maiden_surname"] = maiden or ""


def subset_people(people: dict, families: dict, root_id: str, max_people: int, include_spouses: bool) -> set[str]:
    if root_id not in people:
        raise SystemExit(f"Root {root_id} not in GEDCOM")
    selected = set()
    q = deque([root_id])
    while q and len(selected) < max_people:
        pid = q.popleft()
        if pid in selected or pid not in people:
            continue
        selected.add(pid)
        p = people[pid]
        # parents via FAMC
        for fid in p["famc"]:
            fam = families.get(fid)
            if not fam:
                continue
            for parent in (fam.get("husb"), fam.get("wife")):
                if parent and parent not in selected:
                    q.append(parent)
            for child in fam.get("children") or []:
                if child not in selected:
                    q.append(child)
        # spouses and children via FAMS
        for fid in p["fams"]:
            fam = families.get(fid)
            if not fam:
                continue
            if include_spouses:
                for spouse in (fam.get("husb"), fam.get("wife")):
                    if spouse and spouse != pid and spouse not in selected:
                        q.append(spouse)
            for child in fam.get("children") or []:
                if child not in selected:
                    q.append(child)
    return selected


def gather_events_places(people: dict, families: dict, selected: set[str]) -> tuple[list, dict]:
    events = []
    places: dict[str, dict] = {}

    def add_place(name: str, ref: dict):
        if not name:
            return
        key = name.strip()
        if key not in places:
            places[key] = {"id": f"P{len(places)+1}", "name": key, "refs": []}
        places[key]["refs"].append(ref)

    eid = 0
    for pid in selected:
        p = people[pid]
        for e in p["events"]:
            eid += 1
            ev = {
                "id": f"E{eid}",
                "person_id": pid,
                "family_id": None,
                "type": e["type"],
                "date": e["date"],
                "place": e["place"],
                "label": f"{e['type']}: {p['name']}",
            }
            events.append(ev)
            add_place(e["place"], {"type": "person_event", "person_id": pid, "event_id": ev["id"]})

    for fid, fam in families.items():
        members = {fam.get("husb"), fam.get("wife"), *(fam.get("children") or [])}
        if not (members & selected):
            continue
        for e in fam["events"]:
            eid += 1
            ev = {
                "id": f"E{eid}",
                "person_id": None,
                "family_id": fid,
                "type": e["type"],
                "date": e["date"],
                "place": e["place"],
                "label": f"{e['type']}: family {fid}",
            }
            events.append(ev)
            add_place(e["place"], {"type": "family_event", "family_id": fid, "event_id": ev["id"]})

    return events, places


def sort_key_date(date: str) -> tuple:
    # crude: extract first 4-digit year
    m = re.search(r"(\d{4})", date or "")
    return (int(m.group(1)) if m else 9999, date or "")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--fixture", default="kennedy")
    parser.add_argument("--full", action="store_true", help="Import all people, ignore max_people")
    args = parser.parse_args()

    fixture_dir = ROOT / "fixtures" / args.fixture
    config = json.loads((fixture_dir / "config.json").read_text(encoding="utf-8"))
    ged_path = fixture_dir / config["gedcom"]
    text = ged_path.read_text(encoding="utf-8", errors="replace")
    lines = parse_gedcom(text)
    recs = records_by_tag(lines)
    people, families = build_people_families(recs.get("INDI", []), recs.get("FAM", []))

    root_id = config["root_person_id"]
    if args.full:
        selected = set(people.keys())
    else:
        selected = subset_people(
            people,
            families,
            root_id,
            int(config.get("max_people", 100)),
            bool(config.get("include_spouses", True)),
        )

    people_out = {pid: people[pid] for pid in selected}
    families_out = {}
    for fid, fam in families.items():
        members = {fam.get("husb"), fam.get("wife"), *(fam.get("children") or [])}
        if members & selected:
            fam2 = dict(fam)
            fam2["children"] = [c for c in fam["children"] if c in selected]
            if fam2.get("husb") and fam2["husb"] not in selected:
                fam2["husb"] = None
            if fam2.get("wife") and fam2["wife"] not in selected:
                fam2["wife"] = None
            families_out[fid] = fam2

    events, places = gather_events_places(people_out, families_out, selected)
    events.sort(key=lambda e: sort_key_date(e.get("date", "")))

    # stats helpers
    surnames = defaultdict(int)
    for p in people_out.values():
        if p["surname"]:
            surnames[p["surname"]] += 1

    core = {
        "meta": {
            "fixture": args.fixture,
            "title": config.get("title", args.fixture),
            "root_person_id": root_id,
            "person_count": len(people_out),
            "family_count": len(families_out),
            "event_count": len(events),
            "place_count": len(places),
            "source": config.get("source_url"),
            "subset": not args.full,
            "max_people": config.get("max_people"),
        },
        "people": people_out,
        "families": families_out,
        "events": events,
        "places": places,
        "stats": {
            "person_count": len(people_out),
            "family_count": len(families_out),
            "event_count": len(events),
            "place_count": len(places),
            "sex": {
                "M": sum(1 for p in people_out.values() if p["sex"] == "M"),
                "F": sum(1 for p in people_out.values() if p["sex"] == "F"),
                "U": sum(1 for p in people_out.values() if p["sex"] not in ("M", "F")),
            },
            "top_surnames": sorted(
                [{"surname": k, "count": v} for k, v in surnames.items()],
                key=lambda x: -x["count"],
            )[:15],
        },
    }

    out_dir = ROOT / "data" / args.fixture
    out_dir.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(core, ensure_ascii=False, indent=2)
    out_path = out_dir / "core.json"
    out_path.write_text(payload + "\n", encoding="utf-8")

    # file:// cannot reliably fetch JSON — expose as JS global
    site_data = ROOT / "site" / "data"
    site_data.mkdir(parents=True, exist_ok=True)
    (site_data / "core.json").write_text(payload + "\n", encoding="utf-8")
    (site_data / "core.js").write_text(
        "window.CORE_DATA = " + payload + ";\n", encoding="utf-8"
    )

    print(
        json.dumps(
            {
                "wrote": str(out_path),
                "site_js": str(site_data / "core.js"),
                "people": len(people_out),
                "families": len(families_out),
                "events": len(events),
                "places": len(places),
                "root": root_id,
            },
            ensure_ascii=True,
        )
    )


if __name__ == "__main__":
    main()

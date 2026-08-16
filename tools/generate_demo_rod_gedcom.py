#!/usr/bin/env python3
"""Generate a fictional Cyrillic GEDCOM for RU-market demos (~100 people).

Extra life events come from vault/events/assignments.json (before FAMC/FAMS).
Bios are not written into the GEDCOM. After generate + import:
  python tools/embed_demo_editorial.py
"""

from __future__ import annotations

import json
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "fixtures" / "demo-rod"
OUT_GED = OUT_DIR / "demo-rod.ged"
ASSIGNMENTS = OUT_DIR / "vault" / "events" / "assignments.json"

RNG = random.Random(42)

MALE_GIVEN = [
    "Иван", "Пётр", "Алексей", "Николай", "Сергей", "Михаил", "Андрей",
    "Василий", "Дмитрий", "Фёдор", "Григорий", "Павел", "Тихон", "Егор",
    "Степан", "Яков", "Кузьма", "Тимофей", "Роман", "Илья",
]
FEMALE_GIVEN = [
    "Мария", "Анна", "Елена", "Ольга", "Татьяна", "Наталья", "Екатерина",
    "Прасковья", "Агриппина", "Варвара", "Ирина", "Любовь", "Вера", "Надежда",
    "Зинаида", "Клавдия", "Пелагея", "Ульяна", "Софья", "Дарья",
]
SURNAMES_M = ["Петров", "Смирнов", "Иванов", "Кузнецов", "Попов", "Соколов", "Морозов", "Волков"]
SURNAMES_F = ["Петрова", "Смирнова", "Иванова", "Кузнецова", "Попова", "Соколова", "Морозова", "Волкова"]

PLACES = [
    "Самара, Самарская губ.",
    "с. Рождествено, Самарский уезд, Самарская губ.",
    "с. Красный Яр, Самарская губ.",
    "Сызрань, Симбирская губ.",
    "Симбирск, Симбирская губ.",
    "Бугуруслан, Самарская губ.",
    "Москва",
    "Санкт-Петербург",
    "Казань, Казанская губ.",
    "Оренбург",
]

CHURCHES = [
    "церковь Рождества Христова, с. Рождествено",
    "Казанский собор, Самара",
    "Вознесенский собор, Самара",
    "церковь Николая Чудотворца, Сызрань",
]

PATRON = {
    "Иван": ("Иванович", "Ивановна"),
    "Пётр": ("Петрович", "Петровна"),
    "Алексей": ("Алексеевич", "Алексеевна"),
    "Николай": ("Николаевич", "Николаевна"),
    "Сергей": ("Сергеевич", "Сергеевна"),
    "Михаил": ("Михайлович", "Михайловна"),
    "Андрей": ("Андреевич", "Андреевна"),
    "Василий": ("Васильевич", "Васильевна"),
    "Дмитрий": ("Дмитриевич", "Дмитриевна"),
    "Фёдор": ("Фёдорович", "Фёдоровна"),
    "Григорий": ("Григорьевич", "Григорьевна"),
    "Павел": ("Павлович", "Павловна"),
    "Тихон": ("Тихонович", "Тихоновна"),
    "Егор": ("Егорович", "Егоровна"),
    "Степан": ("Степанович", "Степановна"),
    "Яков": ("Яковлевич", "Яковлевна"),
    "Кузьма": ("Кузьмич", "Кузьминична"),
    "Тимофей": ("Тимофеевич", "Тимофеевна"),
    "Роман": ("Романович", "Романовна"),
    "Илья": ("Ильич", "Ильинична"),
}


def patronymic(father_given: str, sex: str) -> str:
    m, f = PATRON.get(father_given, (father_given + "ович", father_given + "овна"))
    return m if sex == "M" else f


def year_date(y: int, month: int | None = None, day: int | None = None) -> str:
    months = ["", "JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
    if day and month:
        return f"{day} {months[month]} {y}"
    if month:
        return f"{months[month]} {y}"
    return str(y)


def load_assignments() -> dict[str, list[dict]]:
    if not ASSIGNMENTS.is_file():
        return {}
    data = json.loads(ASSIGNMENTS.read_text(encoding="utf-8"))
    by: dict[str, list[dict]] = {}
    for ev in data.get("events") or []:
        pid = ev.get("person_id")
        if not pid:
            continue
        by.setdefault(pid, []).append(ev)
    return by


def assignment_lines(ev: dict) -> list[str]:
    tag = (ev.get("gedcom_tag") or "EVEN").strip()
    value = str(ev.get("value") or "").strip()
    lines: list[str] = []
    if tag == "EVEN":
        lines.append("1 EVEN")
        even_type = ev.get("gedcom_even_type")
        if even_type:
            lines.append(f"2 TYPE {even_type}")
    elif value:
        lines.append(f"1 {tag} {value}")
    else:
        lines.append(f"1 {tag}")
    if ev.get("date"):
        lines.append(f"2 DATE {ev['date']}")
    if ev.get("place"):
        lines.append(f"2 PLAC {ev['place']}")
    return lines


def generate() -> dict:
    people: list[dict] = []
    families: list[dict] = []
    extra_by_person = load_assignments()

    def add_person(given, patron, surname, sex, birth_y, death_y, place) -> dict:
        p = {
            "id": f"I{len(people) + 1}",
            "given": given,
            "patron": patron,
            "surname": surname,
            "sex": sex,
            "birth_y": birth_y,
            "death_y": death_y,
            "place": place,
            "famc": None,
            "fams": [],
        }
        people.append(p)
        return p

    def find_couple_fam(husb_id: str | None, wife_id: str | None):
        for fam in families:
            if fam["husb"] == husb_id and fam["wife"] == wife_id:
                return fam
        return None

    def add_or_update_fam(husb, wife, children, marr_y, place) -> dict:
        existing = find_couple_fam(husb["id"] if husb else None, wife["id"] if wife else None)
        if existing:
            for c in children:
                if c["id"] not in existing["children"]:
                    existing["children"].append(c["id"])
                c["famc"] = existing["id"]
            return existing
        fam = {
            "id": f"F{len(families) + 1}",
            "husb": husb["id"] if husb else None,
            "wife": wife["id"] if wife else None,
            "children": [c["id"] for c in children],
            "marr_y": marr_y,
            "place": place,
        }
        families.append(fam)
        if husb:
            husb["fams"].append(fam["id"])
        if wife:
            wife["fams"].append(fam["id"])
        for c in children:
            c["famc"] = fam["id"]
        return fam

    g0_f = add_person("Тихон", "Егорович", "Петров", "M", 1820, 1891, PLACES[1])
    g0_m = add_person("Прасковья", "Васильевна", "Иванова", "F", 1825, 1898, PLACES[1])
    couples = [(g0_f, g0_m, 0)]

    for gen, base_year in enumerate([1846, 1875, 1905, 1935, 1965]):
        if len(people) >= 100:
            break
        next_couples = []
        for father, mother, sidx in couples:
            if len(people) >= 100:
                break
            n_kids = RNG.randint(2, 5)
            kids = []
            for i in range(n_kids):
                if len(people) >= 100:
                    break
                sex = "M" if i % 2 == 0 else "F"
                if RNG.random() < 0.15:
                    sex = "F" if sex == "M" else "M"
                by = base_year + RNG.randint(0, 12) + i * 2
                given = RNG.choice(MALE_GIVEN if sex == "M" else FEMALE_GIVEN)
                patron = patronymic(father["given"], sex)
                surname = "Петров" if sex == "M" and sidx == 0 else (
                    "Петрова" if sex == "F" and sidx == 0 else (SURNAMES_M[sidx] if sex == "M" else SURNAMES_F[sidx])
                )
                if sidx == 0:
                    surname = "Петров" if sex == "M" else "Петрова"
                place = RNG.choice([father["place"], mother["place"], PLACES[0], PLACES[2]])
                death_y = None
                if by < 1970 and RNG.random() < 0.5:
                    death_y = min(2015, by + RNG.randint(20, 90))
                kids.append(add_person(given, patron, surname, sex, by, death_y, place))

            marr_y = max(father["birth_y"] + 22, base_year - 5)
            add_or_update_fam(father, mother, kids, marr_y, father["place"])

            for child in kids:
                if len(people) >= 98:
                    break
                if child["sex"] == "M" and RNG.random() < 0.8:
                    ws = RNG.randint(1, 7)
                    wby = child["birth_y"] + RNG.randint(-2, 4)
                    w = add_person(
                        RNG.choice(FEMALE_GIVEN),
                        patronymic(RNG.choice(MALE_GIVEN), "F"),
                        SURNAMES_F[ws],
                        "F",
                        wby,
                        None if child["birth_y"] > 1960 else min(2015, wby + RNG.randint(40, 85)),
                        RNG.choice(PLACES),
                    )
                    add_or_update_fam(child, w, [], child["birth_y"] + RNG.randint(20, 28), child["place"])
                    next_couples.append((child, w, 0 if gen < 3 else ws))
                elif child["sex"] == "F" and RNG.random() < 0.5:
                    hs = RNG.randint(1, 7)
                    hby = child["birth_y"] + RNG.randint(-2, 3)
                    h = add_person(
                        RNG.choice(MALE_GIVEN),
                        patronymic(RNG.choice(MALE_GIVEN), "M"),
                        SURNAMES_M[hs],
                        "M",
                        hby,
                        None if child["birth_y"] > 1960 else min(2015, hby + RNG.randint(40, 85)),
                        RNG.choice(PLACES),
                    )
                    add_or_update_fam(h, child, [], child["birth_y"] + RNG.randint(20, 28), child["place"])
                    next_couples.append((h, child, hs))
        couples = next_couples or couples
        if not next_couples:
            break

    root = next(
        (p for p in people if p["surname"] in ("Петров", "Петрова") and 1925 <= p["birth_y"] <= 1945),
        people[0],
    )

    lines = [
        "0 HEAD",
        "1 SOUR DemoRodGenerator",
        "2 NAME Генератор демо-рода",
        "2 VERS 1.0",
        "1 DEST ANY",
        "1 DATE 15 AUG 2026",
        "1 FILE demo-rod.ged",
        "1 GEDC",
        "2 VERS 5.5.1",
        "2 FORM LINEAGE-LINKED",
        "1 CHAR UTF-8",
        "1 LANG Russian",
        "1 NOTE Вымышленный род для демо офлайн-книги. Не историческая генеалогия.",
        "0 @SUBM@ SUBM",
        "1 NAME Демо-род Петровых",
    ]

    for p in people:
        givn = f"{p['given']} {p['patron']}".strip()
        lines.append(f"0 @{p['id']}@ INDI")
        lines.append(f"1 NAME {givn} /{p['surname']}/")
        lines.append(f"2 GIVN {givn}")
        lines.append(f"2 SURN {p['surname']}")
        lines.append(f"1 SEX {p['sex']}")
        lines.append("1 BIRT")
        lines.append(f"2 DATE {year_date(p['birth_y'], RNG.randint(1, 12), RNG.randint(1, 28))}")
        lines.append(f"2 PLAC {p['place']}")
        if RNG.random() < 0.3:
            lines.append("1 BAPM")
            lines.append(f"2 DATE {year_date(p['birth_y'], RNG.randint(1, 12), RNG.randint(1, 28))}")
            lines.append(f"2 PLAC {RNG.choice(CHURCHES)}")
        if p["death_y"]:
            lines.append("1 DEAT")
            lines.append(f"2 DATE {year_date(p['death_y'], RNG.randint(1, 12), RNG.randint(1, 28))}")
            lines.append(f"2 PLAC {p['place']}")
        if RNG.random() < 0.2:
            lines.append(
                f"1 OCCU {RNG.choice(['крестьянин', 'мещанин', 'купец', 'учитель', 'солдат', 'домохозяйка'])}"
            )
        for ev in extra_by_person.get(p["id"], []):
            lines.extend(assignment_lines(ev))
        if p["famc"]:
            lines.append(f"1 FAMC @{p['famc']}@")
        for fid in p["fams"]:
            lines.append(f"1 FAMS @{fid}@")

    for fam in families:
        lines.append(f"0 @{fam['id']}@ FAM")
        if fam["husb"]:
            lines.append(f"1 HUSB @{fam['husb']}@")
        if fam["wife"]:
            lines.append(f"1 WIFE @{fam['wife']}@")
        for cid in fam["children"]:
            lines.append(f"1 CHIL @{cid}@")
        if fam["marr_y"]:
            lines.append("1 MARR")
            lines.append(f"2 DATE {year_date(fam['marr_y'], RNG.randint(1, 12), RNG.randint(1, 28))}")
            lines.append(f"2 PLAC {RNG.choice(CHURCHES) if RNG.random() < 0.55 else fam['place']}")

    lines.append("0 TRLR")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    OUT_GED.write_text("\n".join(lines) + "\n", encoding="utf-8")

    meta = {
        "people": len(people),
        "families": len(families),
        "root_person_id": root["id"],
        "root_name": f"{root['given']} {root['patron']} {root['surname']}",
        "path": str(OUT_GED),
    }
    (OUT_DIR / "generate-meta.json").write_text(
        json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(json.dumps(meta, ensure_ascii=False))
    return meta


if __name__ == "__main__":
    generate()

"""Audit one country at a time after the SQLite → pack export. No network."""
import hashlib
import json
import sqlite3
import sys
from pathlib import Path
from checkpoint import ROOT, atomic_write

sys.path.insert(0, str(ROOT / "scripts/historical-data/lib"))
from dataset import Dataset, event_span
from primary_evidence import PERIODS, share, evidence_errors, STANDARD

PROGRESS = ROOT / "research_progress/expansion30"
WORLD = ROOT / "public/data/world"
PLAN = json.loads((PROGRESS / "plan.json").read_text())
# Only admit a country to this audit once all its authors' files are in the release tree.
RELEASES = {"US": "США", "NL": "Нидерланды", "BE": "Бельгия", "MX": "Мексика", "CA": "Канада", "NZ": "Новая Зеландия"}
CITIES = {"us-honolulu": "Гонолулу", "us-new-orleans": "Новый Орлеан", "us-los-angeles": "Лос-Анджелес", "us-seattle": "Сиэтл", "us-denver": "Денвер", "us-las-vegas": "Лас-Вегас", "us-dallas": "Даллас", "us-miami": "Майами",
          "nl-amsterdam": "Амстердам", "nl-rotterdam": "Роттердам", "nl-utrecht": "Утрехт",
          "be-brussels": "Брюссель", "be-antwerp": "Антверпен", "be-ghent": "Гент",
          "mx-mexico-city": "Мехико", "mx-guadalajara": "Гвадалахара", "mx-monterrey": "Монтеррей",
          "ca-montreal": "Монреаль", "ca-toronto": "Торонто", "ca-vancouver": "Ванкувер",
          "nz-auckland": "Окленд", "nz-wellington": "Веллингтон", "nz-christchurch": "Крайстчерч"}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def digest(payload):
    return hashlib.sha256(payload).hexdigest()


def verify_export():
    manifest = json.loads((WORLD / "manifest.json").read_text())
    ids = {"events": set(), "contexts": set()}
    for entry in [*manifest["packs"].values(), manifest["locations"], manifest["sources"]]:
        raw = (WORLD / entry["file"]).read_bytes()
        require(entry["sha256"] == digest(raw), entry["file"])
        if entry["file"].startswith("packs/"):
            pack = json.loads(raw)
            for table, rows in ids.items():
                rows.update(item["id"] for item in pack[table])
    db_path = ROOT / "data/research/historical.sqlite"
    with sqlite3.connect(db_path.as_uri() + "?mode=ro", uri=True) as db:
        require(db.execute("pragma integrity_check").fetchall() == [("ok",)], "SQLite integrity")
        for table, rows in ids.items():
            present = {row[0] for row in db.execute("SELECT id FROM " + table)}
            require(rows <= present, f"Missing {table} in SQLite")
    return manifest, ids


def verify_rows(rows, sources, exported, table):
    for row in rows:
        key = row["id"]
        require(row.get("research_standard") == STANDARD, key)
        if table == "events":
            start, end = [d.year for d in event_span(row)]
        else:
            start, end = row["period_start"], row["period_end"]
        require(1900 <= start <= end <= 2020, key)
        if row["verification_status"] != "verified":
            require(key not in exported[table], key)
            continue
        require(key in exported[table], key)
        docs = row.get("evidence", [])
        require(any("wikipedia.org" not in doc["url"] for doc in docs), key)
        for doc in docs:
            require(not evidence_errors(doc, sources) and doc["source_id"] in row["source_ids"], key)


def coverage(data, events, contexts, city, gate):
    own = [e for e in events if e["geographic_scope"] == "municipal" and city in e["location_ids"]]
    result = share(own, data.sources)
    years = {event_span(e)[0].year for e in own if e["verification_status"] == "verified"}
    local = [c for c in contexts if c["location_id"] == city]
    # A regional record reaches a city only through an ancestor valid at the date of the record.
    regional = [e for e in events if e["geographic_scope"] in {"regional", "district"}
                and e["verification_status"] == "verified" and
                set(e["location_ids"]).intersection(data.history_chain_at(city, event_span(e)[0]))]
    result.update(regional=len(regional), contexts=sum(c["verification_status"] == "verified" for c in local),
                  unverified=[e["id"] for e in own + local if e["verification_status"] != "verified"],
                  eras=[f"{a}–{b}" for a, b in PERIODS if any(a <= y <= b for y in years)],
                  missingLocalDecades=[a for a in range(1900, 2021, 10) if not any(a <= y < a+10 for y in years)],
                  missingInheritedDecades=[int(y) for y, row in gate["decades"].items() if row["usable"] < 2],
                  state=gate["readiness"])
    if result["state"] == "supported":
        require(result["meets55Percent"] and result["contexts"] and not result["missingInheritedDecades"], city)
    return result


def main():
    data = Dataset.load()
    world, exported = verify_export()
    planned = [city for cities in PLAN.values() for city in cities]
    require(len(planned) == len(set(planned)), "Plan has duplicate locations")
    require(all(city.startswith(code.lower() + "-") for code, cities in PLAN.items() for city in cities),
            "City ID does not match its country")
    jobs = {}
    total = []
    countries = {}
    for code, cities in PLAN.items():
        if code not in RELEASES:
            for city in cities:
                jobs[city] = {"next": "Проверить авторские файлы и зарегистрировать географию при запуске этой страны."}
            continue
        events = [e for e in data.events if code in e["country_codes"] and e.get("research_standard") == STANDARD]
        contexts = [e for e in data.contexts if code == e["country_code"] and e.get("research_standard") == STANDARD]
        verify_rows(events, data.sources, exported, "events")
        verify_rows(contexts, data.sources, exported, "contexts")
        total.extend(events)
        countries[code] = share(events, data.sources)
        require(countries[code]["meets55Percent"], code)
        for city in cities:
            require(data.locations[city]["country"] == code, city)
            jobs[city] = coverage(data, events, contexts, city, world["coverage"][city])
        sources = sorted(k for k, s in data.sources.items() if s.get("country") == code)
        summary = dict(source_ids=sources, verified_event_ids=sorted(e["id"] for e in events if e["verification_status"] == "verified"),
                       verified_context_ids=sorted(c["id"] for c in contexts if c["verification_status"] == "verified"),
                       coverage={city: jobs[city] for city in cities}, country=countries[code],
                       national=sum(e["geographic_scope"] == "national" for e in events),
                       unverified=[e["id"] for e in events + contexts if e["verification_status"] != "verified"])
        path = PROGRESS / code.lower()
        atomic_write(path / "checkpoint.json", summary)
        area = "Провинция" if code == "CA" else "Регион"
        lines = [f"# {RELEASES[code]} · 1900–2020", "",
                 f"Событий {len(summary['verified_event_ids'])}, в том числе общегосударственных {summary['national']}. "
                 f"Прямые первичные документы у {countries[code]['primary']} ({countries[code]['percentage']}%). "
                 f"Записей быта {len(summary['verified_context_ids'])}. Непроверенных записей {len(summary['unverified'])}.", "",
                 f"| Город | Местные | Из них первичные | Доля | {area} | Местный быт | Периоды из 7 | Нет местных событий в десятилетиях | Непроверено | Статус пакета |",
                 "|---|---:|---:|---:|---:|---:|---:|---|---:|---|"]
        for city in cities:
            x = jobs[city]
            gaps = ", ".join(str(y) for y in x["missingLocalDecades"]) or "—"
            lines.append(f"| {CITIES[city]} | {x['verified']} | {x['primary']} | {x['percentage']}% | {x['regional']} | {x['contexts']} | {len(x['eras'])} | {gaps} | {len(x['unverified'])} | {x['state']} |")
        lines += ["", "Городская доля учитывает уникальные местные события. В региональном столбце указаны события соответствующего региона на дату события. "
                  "Контексты и унаследованные события в городскую долю не входят. Последнее десятилетие ограничено 2020 годом.",
                  "", "[Периоды, пробелы, ID источников и событий](checkpoint.json) · [Проверки, ограничения и следующие задачи](README.md)", ""]
        atomic_write(path / "coverage.md", "\n".join(lines))
    combined = share(total, data.sources)
    require(combined["meets55Percent"], "Primary evidence below 55%")
    atomic_write(PROGRESS / "tasks.json", dict(cities=jobs, countries=countries, combined=combined,
                                                manifest=digest((WORLD / "manifest.json").read_bytes())))
    print(f"Expansion ({len(planned)} cities):", len(RELEASES), "country packages,", combined["verified"], "events,", combined["percentage"], "% primary")


if __name__ == "__main__":
    main()

"""Export browser-ready packs from data/research/historical.sqlite.

Output (all generated, safe to delete):
  public/data/world/manifest.json          version, checksums, per-pack counts, per-settlement coverage
  public/data/world/locations.json        compact registry with time-aware names and parents (bundled by the app)
  public/data/world/sources.json          attribution list for the atlas
  public/data/world/packs/<location>.json verified events and contexts anchored at that location
  data/locations/{locations,historical_names,historical_boundaries}.json   merged research views
  data/sources/source_registry.json
  docs/COVERAGE_REPORT.md, docs/LOCAL_SOURCE_REGISTRY.md
  src/i18n/en.world.generated.json        English text authored next to the Russian (countries added in world-1.2)

Only `verified` records are exported to the game. `needs_review` stays in the research database.
"""
from __future__ import annotations

import datetime as dt
import hashlib
import json
import os
import sqlite3
import sys
from collections import Counter, defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "lib"))
from dataset import COUNTRY_DIRS, DATA, LEVEL_BY_TYPE, ROOT, STRICT_BATCH, STRICT_BATCH_LAST_YEAR, Dataset, event_span, period_end, period_start  # noqa: E402
from primary_evidence import COUNTRIES as PRIMARY_COUNTRIES, STANDARD as PRIMARY_STANDARD, applies as strict_archive_record, has_primary  # noqa: E402

DB_PATH = DATA / "research" / "historical.sqlite"
OUT = ROOT / "public" / "data" / "world"
WORLD_DATASET_VERSION = "world-1.3.0"
DECADES = list(range(1900, 2030, 10))
SETTLEMENT_TYPES = {"city", "town", "village", "rural_area", "gmina"}
ERAS = [(1900, 1919), (1920, 1939), (1940, 1959), (1960, 1979), (1980, 1999), (2000, 2009), (2010, 2019), (2020, 2025)]
# A settlement is offered only when every decade a 1900–1940 birth cohort lives through (to 2026) has inherited
# background, and the place itself has enough local records to be distinguishable from its neighbours.
GATE_DECADES = list(range(1900, 2030, 10))
GATE_MIN_EVENTS_PER_DECADE = 2
GATE_MIN_LOCAL_EVENTS = 8


def dump(path: Path, payload) -> str:
    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(payload, ensure_ascii=False, separators=(",", ":"), sort_keys=True) + "\n"
    temporary = path.with_name(path.name + '.tmp')
    temporary.write_text(text, encoding="utf-8")
    os.replace(temporary, path)
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def pretty(path: Path, payload) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def load_from_db() -> Dataset:
    connection = sqlite3.connect(str(DB_PATH))
    data = Dataset()
    for (payload,) in connection.execute("SELECT json FROM locations"):
        location = json.loads(payload)
        data.locations[location["id"]] = location
    for (payload, legacy) in connection.execute("SELECT json, legacy FROM events ORDER BY start_date, id"):
        event = json.loads(payload)
        event["_legacy"] = bool(legacy)
        data.events.append(event)
    for (payload,) in connection.execute("SELECT json FROM contexts ORDER BY id"):
        data.contexts.append(json.loads(payload))
    for (payload, legacy) in connection.execute("SELECT json, legacy FROM sources"):
        source = json.loads(payload)
        source["_legacy"] = bool(legacy)
        data.sources[source["source_id"]] = source
    connection.close()
    return data


def compact_location(location: dict) -> dict:
    coords = location.get("coordinates")
    return {
        "id": location["id"],
        "type": location["type"],
        "level": LEVEL_BY_TYPE[location["type"]],
        "country": location.get("country"),
        "settlementClass": location.get("settlement_class"),
        "wikidata": location.get("wikidata"),
        "coordinates": {"lat": coords["lat"], "lon": coords["lon"]} if coords else None,
        "names": [{"name": name["name"], "locative": name.get("locative"), "from": name.get("from"), "to": name.get("to")}
                  for name in location.get("names_ru", [])],
        "parents": [{"id": parent["id"], "from": parent.get("from"), "to": parent.get("to")} for parent in location.get("parents", [])],
        "occupations": [{"by": item.get("by_ru"), "from": item.get("from"), "to": item.get("to")} for item in location.get("occupations", [])],
        "validFrom": location.get("valid_from"),
        "validTo": location.get("valid_to"),
        "legacyIds": location.get("legacy_ids", []),
        # A city divided for a period (Berlin 1949–1990): a resident lives in exactly one part during it.
        "partitions": [{"from": item.get("from"), "to": item.get("to"), "into": item["into"]} for item in location.get("partition", [])],
        # Abolished for a while and later restored (GDR Länder 1952–1990).
        "abolished": [{"from": item.get("from"), "to": item.get("to")} for item in location.get("abolished", [])],
    }


def compact_event(event: dict) -> dict:
    eligibility = event.get("eligibility") or {}
    record = {
        "id": event["id"],
        "title": event["title"],
        "start": event["start_date"],
        "end": event.get("end_date"),
        "precision": event["date_precision"],
        "approximate": bool(event.get("approximate")),
        "scope": event["geographic_scope"],
        "locationIds": event["location_ids"],
        "countries": event.get("country_codes", []),
        "category": event["category"],
        "summary": event["historical_summary"],
        "groups": event.get("affected_groups", []),
        "eligibility": {"minAge": eligibility.get("min_age"), "maxAge": eligibility.get("max_age"), "groupsAny": eligibility.get("groups_any", [])},
        "impacts": event.get("potential_impacts", []),
        "hooks": event.get("narrative_hooks", []),
        "sensitive": bool(event.get("sensitive")),
        "sourceIds": event["source_ids"],
        "confidence": event["confidence"],
        "legacy": bool(event.get("_legacy")),
    }
    if event.get("legacy_requires_flag"):
        record["requiresFlag"] = event["legacy_requires_flag"]
    # True for the state, untrue for one part of it (Ottoman reforms in Austro-Hungarian-run Bosnia before 1908).
    if event.get("not_in_location_ids"):
        record["notIn"] = event["not_in_location_ids"]
    return record


def compact_context(context: dict) -> dict:
    return {
        "id": context["id"],
        "locationId": context["location_id"],
        "from": int(context["period_start"]),
        "to": int(context["period_end"]),
        "type": context["context_type"],
        "attribute": context.get("attribute"),
        "title": context.get("title"),
        "description": context["description"],
        "statistics": [{key: stat.get(key) for key in ("indicator", "value", "unit", "year", "area_id", "population", "method_note", "source_id")}
                       for stat in context.get("statistics", [])],
        "sourceIds": context["source_ids"],
        "confidence": context["confidence"],
    }


def inherited_events(data: Dataset, location_id: str, start_year: int, end_year: int, events: list) -> list:
    """Events relevant at a fixed residence between two years, matched with the hierarchy valid at the event date."""
    result = []
    for event in events:
        start, end = event_span(event)
        if end.year < start_year or start.year > end_year:
            continue
        probe = max(start, dt.date(start_year, 1, 1))
        chain = set(data.history_chain_at(location_id, probe))
        if chain & set(event["location_ids"]):
            result.append(event)
    return result


def matched_level(data: Dataset, location_id: str, event: dict, year: int) -> str:
    chain = data.history_chain_at(location_id, max(event_span(event)[0], dt.date(year, 1, 1)))
    hits = [node for node in chain if node in event["location_ids"]]
    return (data.level(hits[0]) or "?") if hits else "?"


def decade_residences(location: dict, decade: int) -> list:
    """Ways to live in a place through a decade: one per part of a divided city, each with the city itself for the
    undivided years. Coverage must hold for whichever part she gets."""
    first, last = decade, min(decade + 9, 2025)
    for partition in location.get("partition", []):
        start, end = max(first, period_start(partition.get("from")).year), min(last, period_end(partition.get("to")).year)
        if start > end:
            continue
        options = []
        for part in partition["into"]:
            spans = [(part, start, end)]
            if first < start:
                spans.append((location["id"], first, start - 1))
            if end < last:
                spans.append((location["id"], end + 1, last))
            options.append(spans)
        return options
    return [[(location["id"], first, last)]]


def coverage(data: Dataset, events: list) -> dict:
    result = {}
    parts = {part for location in data.locations.values() for partition in location.get("partition", []) for part in partition["into"]}
    for location in data.locations.values():
        if location["type"] not in SETTLEMENT_TYPES:
            continue
        decades = {}
        for decade in DECADES:
            options = []
            for spans in decade_residences(location, decade):
                found = {}
                for place_id, first, last in spans:
                    for event in inherited_events(data, place_id, first, last, events):
                        found[event["id"]] = event
                options.append({"events": list(found.values()), "_place": spans[0][0]})
            # the worst-covered part decides: the life may land in either
            worst = min(options, key=lambda item: sum(1 for event in item["events"] if not event.get("sensitive")))
            matched = worst["events"]
            levels = Counter(matched_level(data, worst["_place"], event, decade) for event in matched)
            usable = [event for event in matched if not event.get("sensitive")]
            context_count = sum(1 for context in data.contexts if int(context["period_start"]) <= decade + 9 and int(context["period_end"]) >= decade
                                and context["location_id"] in set(data.history_chain_at(location["id"], dt.date(decade, 6, 30))))
            decades[str(decade)] = {"events": len(matched), "usable": len(usable), "levels": dict(levels), "contexts": context_count}
        local = [event for event in events if location["id"] in event["location_ids"]]
        gate_ok = (location["id"] not in parts and len(local) >= GATE_MIN_LOCAL_EVENTS
                   and all(decades[str(decade)]["usable"] >= GATE_MIN_EVENTS_PER_DECADE for decade in GATE_DECADES))
        result[location["id"]] = {"localEvents": len(local), "decades": decades, "meetsCoverageGate": gate_ok}
    return result


OFFICIAL_TYPES = {"archive", "government", "statistics", "municipal", "library", "museum", "academic", "gazetteer", "newspaper_archive"}
OFFICIAL_HINT = ("archiv", "archive", "arsiv", "arkisto", ".gov", "gouv.", "stat.", "stats.", "istat", "destatis", "tuik", "insee",
                 "ons.gov", "census", "legislation", "normattiva", "gazzetta", "finlex", "resmigazete", "bundesregierung", "bundestag",
                 "senato.it", "camera.it", "eduskunta", "tbmm", "prlib", "bpb.de", "lemo", "museo", "museum", "biblio", "kutuphane",
                 "kirjasto", "library", "kela.fi", "europa.eu")


def evidence_kind(source: dict, url: str) -> str:
    """wikipedia | official (state archive, government, statistics, municipal, library, museum, university) | other."""
    if "wikipedia.org" in url:
        return "wikipedia"
    if source.get("source_type") in OFFICIAL_TYPES:
        return "official"
    if source.get("source_type") is None and any(hint in url.lower() for hint in OFFICIAL_HINT):
        return "official"
    return "other"


def report(data: Dataset, all_events: list, exported: list, contexts: list, cover: dict, sources: dict) -> str:
    by_country = Counter(country for event in exported for country in event.get("country_codes", []))
    ctx_country = Counter(context.get("country_code") for context in contexts)
    status = Counter((event.get("country_codes") or ["?"])[0] + ":" + event.get("verification_status", "?") for event in all_events)
    by_decade = defaultdict(Counter)
    by_category = defaultdict(Counter)
    by_location = Counter()
    by_scope = defaultdict(Counter)
    for event in exported:
        country = (event.get("country_codes") or ["?"])[0]
        by_decade[country][event_span(event)[0].year // 10 * 10] += 1
        by_category[country][event["category"]] += 1
        by_scope[country][event["geographic_scope"]] += 1
        for location_id in event["location_ids"]:
            by_location[location_id] += 1
    ctx_decade = defaultdict(Counter)
    ctx_type = defaultdict(Counter)
    for context in contexts:
        for decade in range(int(context["period_start"]) // 10 * 10, int(context["period_end"]) + 1, 10):
            ctx_decade[context["country_code"]][decade] += 1
        ctx_type[context["country_code"]][context["context_type"]] += 1
    countries = list(COUNTRY_DIRS)
    targets = {country: ((300, 150) if country in {"IT", "DE", "CN", "FI", "TR"} else (250, 125)) for country in countries}
    lines = [
        "# Покрытие исторической базы",
        "",
        f"Сгенерирован `scripts/historical-data/export/export.py` {dt.date.today().isoformat()}, набор `{WORLD_DATASET_VERSION}`. "
        "Считаются только записи со статусом `verified`, попавшие в браузерные пакеты. Российская линия, унаследованная от v0.4.0 и опубликованная в браузерном манифесте v0.5.0 (`content/historical`), включена в RU.",
        "",
        f"Для {', '.join(sorted(PRIMARY_COUNTRIES))} и отдельных записей с отметкой `{PRIMARY_STANDARD}` отдельно считается доля прямых первичных документов. "
        "Официальный современный пересказ и документ, подтверждающий лишь часть более широкого утверждения, "
        "не дают первичную опору записи. В таблице ниже учтены все официальные ссылки. "
        "См. [первое расширение](EXPANSION_COVERAGE.md), [12 стран](../research_progress/expansion12/STATUS.md) и [очередь из 30 мест](../research_progress/expansion30/STATUS.md).",
        "",
        "## Страны",
        "",
        "| Страна | События (цель) | Контексты (цель) | Масштабы событий |",
        "|---|---:|---:|---|",
    ]
    for country in countries:
        scopes = ", ".join(f"{key} {value}" for key, value in sorted(by_scope[country].items()))
        lines.append(f"| {country} | {by_country[country]} ({targets[country][0]}) | {ctx_country[country]} ({targets[country][1]}) | {scopes or '—'} |")
    lines += ["", f"Статусы всех авторских записей (включая неэкспортированные): " + ", ".join(f"{key} {value}" for key, value in sorted(status.items())) + ".", ""]
    lines += ["## Чем подтверждены события", "",
              "Доля опубликованных событий, у которых есть хотя бы одно доказательство из архива или официального органа (государственный или муниципальный архив, правительство и парламент, официальный вестник, статистическая служба, национальная библиотека, государственный музей, университет), и доля событий, опирающихся только на Wikipedia. Наследие v0.4 (российские записи без поля `evidence`) считается по реестру источников.", "",
              "| Страна | События | Архив/официальный источник | Только Wikipedia |", "|---|---:|---:|---:|"]
    for country in countries:
        rows = [event for event in exported if (event.get("country_codes") or ["?"])[0] == country]
        official = wiki_only = 0
        for event in rows:
            kinds = {evidence_kind(sources.get(item.get("source_id"), {}), item.get("url", "")) for item in event.get("evidence", [])}
            if event.get("_legacy"):
                kinds = {evidence_kind(sources.get(source_id, {}), sources.get(source_id, {}).get("url", "")) for source_id in event["source_ids"]}
            official += "official" in kinds
            wiki_only += kinds == {"wikipedia"}
        total = len(rows) or 1
        lines.append(f"| {country} | {len(rows)} | {official / total:.0%} | {wiki_only / total:.0%} |")
    lines.append("")
    lines += ["## События по десятилетиям", "", "| Страна | " + " | ".join(f"{decade}е" for decade in DECADES) + " |", "|---|" + "---:|" * len(DECADES)]
    for country in countries:
        lines.append(f"| {country} | " + " | ".join(str(by_decade[country][decade]) for decade in DECADES) + " |")
    lines += ["", "## Контексты по десятилетиям (запись считается в каждом десятилетии своего периода)", "", "| Страна | " + " | ".join(f"{decade}е" for decade in DECADES) + " |", "|---|" + "---:|" * len(DECADES)]
    for country in countries:
        lines.append(f"| {country} | " + " | ".join(str(ctx_decade[country][decade]) for decade in DECADES) + " |")
    lines += ["", "## События по категориям", ""]
    for country in countries:
        lines.append(f"- **{country}**: " + (", ".join(f"{key} {value}" for key, value in by_category[country].most_common()) or "нет"))
    lines += ["", "## Контексты по типам", ""]
    for country in countries:
        lines.append(f"- **{country}**: " + (", ".join(f"{key} {value}" for key, value in ctx_type[country].most_common()) or "нет"))
    lines += ["", "## События, привязанные к узлу географии", "", "| Узел | Тип | Записей |", "|---|---|---:|"]
    for location_id, count in sorted(by_location.items(), key=lambda item: (item[0].split("-")[0], -item[1])):
        lines.append(f"| `{location_id}` {data.name_ru_at(location_id, dt.date(2000, 1, 1)) if location_id in data.locations else ''} | {data.locations.get(location_id, {}).get('type', '?')} | {count} |")
    own_decade = defaultdict(Counter)
    for event in exported:
        for location_id in event["location_ids"]:
            own_decade[location_id][event_span(event)[0].year // 10 * 10] += 1
    lines += ["", "## Собственные записи узлов по десятилетиям", "",
              "Только события, привязанные к самому узлу (без наследования).", "",
              "| Узел | Тип | " + " | ".join(f"{decade}е" for decade in DECADES) + " |", "|---|---|" + "---:|" * len(DECADES)]
    for location_id, counts in sorted(own_decade.items(), key=lambda item: (item[0].split("-")[0], item[0])):
        lines.append(f"| `{location_id}` | {data.locations.get(location_id, {}).get('type', '?')} | " + " | ".join(str(counts[decade]) for decade in DECADES) + " |")
    lines += [
        "",
        "## Унаследованное покрытие населённых пунктов",
        "",
        "Число проверенных событий, доступных жительнице места в каждом десятилетии через иерархию на дату события (все уровни; в скобках — без чувствительных). "
        f"Для меню требуется ≥{GATE_MIN_LOCAL_EVENTS} собственных записей места и ≥{GATE_MIN_EVENTS_PER_DECADE} пригодных событий в каждом десятилетии с {GATE_DECADES[0]} по {GATE_DECADES[-1]} год.",
        "",
        "| Место | Свои | " + " | ".join(f"{decade}е" for decade in DECADES) + " | Порог |",
        "|---|---:|" + "---:|" * len(DECADES) + "---|",
    ]
    for location_id, item in sorted(cover.items()):
        cells = " | ".join(f"{item['decades'][str(decade)]['events']} ({item['decades'][str(decade)]['usable']})" for decade in DECADES)
        lines.append(f"| `{location_id}` | {item['localEvents']} | {cells} | {'да' if item['meetsCoverageGate'] else 'нет'} |")
    sparse = [(location_id, decade) for location_id, item in cover.items() for decade in GATE_DECADES if item["decades"][str(decade)]["usable"] < GATE_MIN_EVENTS_PER_DECADE]
    thin_local = [(location_id, decade) for location_id, item in cover.items() for decade in DECADES
                  if not any(level in {"municipal", "local", "district", "regional"} for level in item["decades"][str(decade)]["levels"])]
    lines += ["", "## Пробелы", "", f"- Пар «место × десятилетие» ниже порога: {len(sparse)}.",
              "- Десятилетия, где у места нет ни одной местной/районной/региональной записи (только национальный фон):"]
    by_place = defaultdict(list)
    for location_id, decade in thin_local:
        by_place[location_id].append(str(decade))
    for location_id, decades in sorted(by_place.items()):
        lines.append(f"  - `{location_id}`: {', '.join(decades)}")
    accessed = sorted(source_id for source_id, source in sources.items() if source.get("status") == "accessed")
    missing = sorted(f"{source_id} ({source.get('status')})" for source_id, source in sources.items() if source.get("status") != "accessed")
    lines += ["", "## Источники", "", f"- Использовано (`accessed`): {len(accessed)}.", f"- Зарегистрировано, но не использовано: {len(missing)}: " + (", ".join(missing) or "нет") + ".", ""]
    return "\n".join(lines)


def english_catalog(data: Dataset, events: list, contexts: list, include_locations=True) -> dict:
    """Russian → English pairs authored next to the records (title_en, historical_summary_en, name_en, …)."""
    exact = {}

    def add(russian, english):
        russian, english = " ".join((russian or "").split()), " ".join((english or "").split())
        if russian and english and russian != english:
            exact.setdefault(russian, english)

    for event in events:
        add(event.get("title"), event.get("title_en"))
        add(event.get("historical_summary"), event.get("historical_summary_en"))
    for context in contexts:
        add(context.get("title"), context.get("title_en"))
        add(context.get("description"), context.get("description_en"))
    for location in data.locations.values() if include_locations else []:
        # Newest first: when one Russian name covers periods with different English names
        # (Салоники: Salonica until 1912, Thessaloniki after), the catalog gives the current one.
        for name in reversed(location.get("names_ru", [])):
            if name.get("name_en"):
                add(name.get("name"), name["name_en"])
                if name.get("locative"):
                    add(name["locative"], name.get("locative_en") or f"in {name['name_en']}")
    return {"exact": dict(sorted(exact.items()))}


def local_source_registry(data: Dataset, events: list, contexts: list) -> str:
    """Per-source record counts, computed rather than typed, plus the access facts researchers recorded."""
    cited = Counter()
    for record in [*events, *contexts]:
        for source_id in set(record.get("source_ids", [])):
            cited[source_id] += 1
    lines = [
        "# Реестр местных источников",
        "",
        f"Сгенерирован `scripts/historical-data/export/export.py` {dt.date.today().isoformat()}, набор `{WORLD_DATASET_VERSION}`. "
        "Число записей посчитано по опубликованным (`verified`) событиям и контекстам, которые ссылаются на источник. "
        "API указан как доступный только там, где исследователь сам проверил документацию или ответ (`api.verified`).",
        "",
    ]
    by_country = defaultdict(list)
    for source in data.sources.values():
        by_country[source.get("country") or "—"].append(source)
    for country in sorted(by_country):
        lines += [f"## {country}", "",
                  "| Источник | Места | Годы | Язык | Тип | API | Выгрузка | Лицензия | Ограничения | Статус | Записей |",
                  "|---|---|---|---|---|---|---|---|---|---|---:|"]
        for source in sorted(by_country[country], key=lambda item: (-cited[item["source_id"]], item["source_id"])):
            places = ", ".join(f"`{location_id}`" for location_id in source.get("location_ids", [])) or "—"
            years = source.get("years") or source.get("historical_coverage") or {}
            span = f"{years.get('from', '?')}–{years.get('to', '?')}" if years else "—"
            api = source.get("api") or {}
            api_text = "да" if api.get("available") and api.get("verified") else ("нет" if api.get("available") is False and api.get("verified") else "не проверено")
            restrictions = "; ".join(source.get("access_restrictions") or []) or "—"
            name = f"[{source.get('name')}]({source.get('url')})"
            lines.append(" | ".join([
                f"| {name}", places, span, ", ".join(source.get("languages") or []) or "—", source.get("source_type") or source.get("access_method") or "—",
                api_text, "да" if source.get("bulk_download") else "нет", str(source.get("license") or "—").replace("|", "/"),
                restrictions.replace("|", "/"), source.get("status") or "—", f"{cited[source['source_id']]} |"]))
        lines.append("")
    return "\n".join(lines)


ERAS_1_3 = [(1900, 1919), (1920, 1939), (1940, 1959), (1960, 1979), (1980, 1999), (2000, 2009), (2010, 2020)]
READINESS_MIN_PRIMARY = 0.55
READINESS_MIN_ERAS = 4


def in_game_period(record: dict) -> bool:
    """world-1.3 records end with 2020; earlier batches keep their published range."""
    if strict_archive_record(record):
        if 'start_date' in record:
            first, last = event_span(record)
            return 1900 <= first.year <= last.year <= 2020
        return 1900 <= int(record['period_start']) <= int(record['period_end']) <= 2020
    if record.get("batch") != STRICT_BATCH:
        return True
    if "start_date" in record:
        return event_span(record)[0].year <= STRICT_BATCH_LAST_YEAR
    return int(record["period_start"]) <= STRICT_BATCH_LAST_YEAR


def has_archive_link(event: dict, sources: dict) -> bool:
    """An evidence link to an archive or official body (D-038 method): archive, library, newspaper archive,
    government, statistics, municipal, museum, academic — or a document a researcher marked as primary."""
    if strict_archive_record(event):
        return has_primary(event, sources)
    return any(item.get("primary") or evidence_kind(sources.get(item.get("source_id"), {}), item.get("url", "")) == "official"
               for item in event.get("evidence", []))


def wikipedia_only(event: dict) -> bool:
    urls = [item.get("url", "") for item in event.get("evidence", [])]
    return bool(urls) and all("wikipedia.org" in url for url in urls)


def is_batch_place(data: Dataset, location: dict) -> bool:
    return location.get("batch") == STRICT_BATCH or (location.get("country") or "") in BATCH_COUNTRIES


BATCH_COUNTRIES = {"RS", "HR", "SI", "BA", "ME", "GR", "AT", "HU", "CZ", "SK", "PT", "IE", "ES", "AR", "CL", "BR", "CU",
                   "CA", "NZ", "NL", "BE", "MX", "AU", "ZA", "CD", "NG", "EG", "MA", "JP", "TH", "VN", "SG", "IN", "IR", "PH"}


def strict_place(location: dict) -> bool:
    """A settlement judged by primary documents: a whole country, or a single new city of an older country."""
    return location.get("country") in PRIMARY_COUNTRIES or location.get("research_standard") == PRIMARY_STANDARD


def reviewed_move_year(location, own, checks, cover, eras):
    """For a later settlement, review the years it can actually receive residents."""
    anchor = location.get('migration_from_event')
    if not anchor or not all(ok for key, ok in checks.items() if key not in {'eras', 'coverageGate'}):
        return None
    record = next((event for event in own if event['id'] == anchor and not event.get('sensitive')), None)
    if not record or len(own) < GATE_MIN_LOCAL_EVENTS:
        return None
    year = event_span(record)[0].year
    if not (1940 < year <= 2020 and all(i in eras for i, (_, end) in enumerate(ERAS_1_3) if end >= year)):
        return None
    if any(cover['decades'][str(decade)]['usable'] < GATE_MIN_EVENTS_PER_DECADE
           for decade in GATE_DECADES if decade + 9 >= year):
        return None
    return year


def readiness(data: Dataset, events: list, contexts: list, cover: dict) -> dict:
    """Per settlement of world-1.3: registered → researching → partially_supported → supported (or needs_review)."""
    result = {}
    for location in data.locations.values():
        if location["type"] not in SETTLEMENT_TYPES or not is_batch_place(data, location):
            continue
        own = [event for event in events if location["id"] in event["location_ids"]]
        review = [event for event in data.events if location["id"] in event.get("location_ids", []) and event.get("verification_status") == "needs_review"]
        primary = [event for event in own if has_archive_link(event, data.sources)]
        eras = {index for index, (first, last) in enumerate(ERAS_1_3) for event in own if first <= event_span(event)[0].year <= last}
        chain = set(data.history_chain_at(location["id"], dt.date(1970, 7, 1))) | set(data.history_chain_at(location["id"], dt.date(2010, 7, 1)))
        context_count = sum(1 for context in contexts if context["location_id"] in chain)
        share = len(primary) / len(own) if own else 0.0
        checks = {
            "coordinates": bool(location.get("coordinates")),
            "coverageGate": bool(cover.get(location["id"], {}).get("meetsCoverageGate")),
            "archiveShare": share >= READINESS_MIN_PRIMARY,
            "eras": len(eras) >= READINESS_MIN_ERAS,
            "everydayContext": context_count > 0,
        }
        if strict_place(location):
            # Detailed history and authored voices are still reviewed separately from having coordinates.
            checks['historicalGeography'] = location.get('geography_review') == 'verified'
            checks['localEverydayContext'] = any(context['location_id'] == location['id'] for context in contexts)
            checks['narrativeReviewed'] = location.get('narrative_review') == 'verified'
            country_events = [event for event in events if location['country'] in event.get('country_codes', []) and strict_archive_record(event)]
            checks['countryPrimaryShare'] = bool(country_events) and sum(has_primary(event, data.sources) for event in country_events) * 100 >= len(country_events) * 55
        if not own:
            state = "registered"
        elif review and len(review) >= max(3, len(own) // 4):
            state = "needs_review"
        elif len(own) < 8:
            state = "researching"
        elif all(checks.values()):
            state = "supported"
        else:
            state = "partially_supported"
        result[location["id"]] = {"state": state, "localEvents": len(own), "primaryEvents": len(primary), "primaryShare": round(share, 3),
                                  "eras": sorted(eras), "contexts": context_count, "checks": checks}
        if state == 'partially_supported' and strict_place(location) and not review:
            year = reviewed_move_year(location, own, checks, cover[location['id']], eras)
            if year:
                result[location['id']]['migrationFromYear'] = year
    return result


def archive_quality_report(data: Dataset, events: list, contexts: list, ready: dict) -> str:
    lines = [
        "# Архивные ссылки и готовность городов (world-1.3)",
        "",
        f"Сгенерирован `scripts/historical-data/export/export.py` {dt.date.today().isoformat()}, набор `{WORLD_DATASET_VERSION}`. "
        "Охват 1900–2020. Доля архивных ссылок = события, у которых есть ссылка на страницу архива или официального органа о том же событии "
        "(государственный и муниципальный архив, библиотека и архив газет, правительство, парламент и официальный вестник, статистика, государственный музей, университет), "
        "/ все проверенные события; считаются различные события, для города — только его собственные. Минимум 55% (решение владельца 13.11.2026). Wikipedia в долю не входит.",
        "",
        f"Для {', '.join(sorted(PRIMARY_COUNTRIES))} и отдельных записей с отметкой `{PRIMARY_STANDARD}` "
        "в числитель входят только непосредственно подтверждающие утверждение первичные документы с проверенным содержанием и полной метаинформацией. "
        "Современная официальная справка или частично относящаяся фотография не увеличивает эту долю. "
        "Общий итог ниже смешивает прежнюю и новую методики и не является общей долей первичных источников. См. [первое расширение](EXPANSION_COVERAGE.md), [12 стран](../research_progress/expansion12/STATUS.md) и [очередь из 30 мест](../research_progress/expansion30/STATUS.md).",
        "",
        "## Страны",
        "",
        "| Страна | События | С архивной ссылкой | Доля | Без архивной ссылки | Только Wikipedia |",
        "|---|---:|---:|---:|---:|---:|",
    ]
    combined = []
    for country in sorted(BATCH_COUNTRIES | {"RU"}):
        rows = [event for event in events if event.get("batch") == STRICT_BATCH and (event.get("country_codes") or ["?"])[0] == country]
        if not rows:
            continue
        combined.extend(rows)
        primary = sum(has_archive_link(event, data.sources) for event in rows)
        lines.append(f"| {country} | {len(rows)} | {primary} | {primary / len(rows):.0%} | {len(rows) - primary} | {sum(wikipedia_only(event) for event in rows)} |")
    if combined:
        primary = sum(has_archive_link(event, data.sources) for event in combined)
        lines.append(f"| **всего** | {len(combined)} | {primary} | {primary / len(combined):.0%} | {len(combined) - primary} | {sum(wikipedia_only(event) for event in combined)} |")
    lines += ["", "## Города", "",
              "| Место | Готовность | Свои события | С архивной ссылкой | Доля | Контексты в цепочке | Периоды | Не выполнено |",
              "|---|---|---:|---:|---:|---:|---|---|"]
    for location_id, item in sorted(ready.items()):
        missing = ", ".join(name for name, ok in item["checks"].items() if not ok) or "—"
        periods = ", ".join(f"{ERAS_1_3[index][0]}–{ERAS_1_3[index][1]}" for index in item["eras"]) or "—"
        lines.append(f"| `{location_id}` {data.name_ru_at(location_id, dt.date(2000, 1, 1))} | {item['state']} | {item['localEvents']} | {item['primaryEvents']} | {item['primaryShare']:.0%} | {item['contexts']} | {periods} | {missing} |")
    inaccessible = sorted((source.get("country") or "?", source_id, (source.get("notes") or "")[:140]) for source_id, source in data.sources.items()
                          if source.get("status") == "inaccessible" and (source.get("country") or "") in BATCH_COUNTRIES)
    lines += ["", "## Недоступные архивы", ""] + ([f"- {country} `{source_id}` — {note}" for country, source_id, note in inaccessible] or ["Нет."])
    return "\n".join(lines) + "\n"


def main() -> int:
    data = load_from_db()
    exported = [event for event in data.events if event.get("verification_status") == "verified" and in_game_period(event)]
    contexts = [context for context in data.contexts if context.get("verification_status") == "verified" and in_game_period(context)]
    # Keep the previous manifest readable while writing atomic replacements. Removing OUT first made an
    # interrupted export erase that checkpoint and broke concurrent read-only checks.
    packs = defaultdict(lambda: {"events": [], "contexts": []})
    for event in exported:
        for location_id in event["location_ids"]:
            packs[location_id]["events"].append(compact_event(event))
            if strict_archive_record(event):
                packs[location_id].setdefault('translations', {}).update(english_catalog(data, [event], [], False)['exact'])
    for context in contexts:
        packs[context["location_id"]]["contexts"].append(compact_context(context))
        if strict_archive_record(context):
            packs[context['location_id']].setdefault('translations', {}).update(english_catalog(data, [], [context], False)['exact'])
    pack_index = {}
    for location_id, pack in sorted(packs.items()):
        file = f"packs/{location_id}.json"
        checksum = dump(OUT / file, {"locationId": location_id, "version": WORLD_DATASET_VERSION, **pack})
        pack_index[location_id] = {"file": file, "events": len(pack["events"]), "contexts": len(pack["contexts"]), "sha256": checksum}
    locations = [compact_location(location) for location in sorted(data.locations.values(), key=lambda item: item["id"])]
    public_sources = [{"id": source_id, "name": source.get("name"), "publisher": source.get("publisher"), "url": source.get("url"),
                       "license": source.get("license")} for source_id, source in sorted(data.sources.items()) if source.get("status") == "accessed"]
    sources_checksum = dump(OUT / "sources.json", {"version": WORLD_DATASET_VERSION, "sources": public_sources})
    cover = coverage(data, exported)
    ready = readiness(data, exported, contexts, cover)
    for location_id, item in ready.items():
        cover.setdefault(location_id, {})["readiness"] = item["state"]
    # Research-only registrations must not become migration destinations for an existing saved life.
    for location in locations:
        authoring = data.locations[location['id']]
        if strict_place(authoring) and location['type'] in SETTLEMENT_TYPES:
            status = ready.get(location['id'], {})
            if 'migrationFromYear' in status:
                location['migrationFromYear'] = status['migrationFromYear']
            location['researchOnly'] = status.get('state') != 'supported' and 'migrationFromYear' not in status
    locations_checksum = dump(OUT / 'locations.json', {'version': WORLD_DATASET_VERSION, 'locations': locations})
    manifest = {
        "worldDatasetVersion": WORLD_DATASET_VERSION,
        "schema": "world-dataset-v1",
        "locations": {"file": "locations.json", "sha256": locations_checksum},
        "sources": {"file": "sources.json", "sha256": sources_checksum},
        "packs": pack_index,
        "coverage": cover,
        "coverageGate": {"decades": GATE_DECADES, "minEventsPerDecade": GATE_MIN_EVENTS_PER_DECADE, "minLocalEvents": GATE_MIN_LOCAL_EVENTS},
        "counts": {"events": len(exported), "contexts": len(contexts), "locations": len(locations), "sources": len(public_sources)},
    }
    dump(OUT / "manifest.json", manifest)
    current_files = {entry['file'] for entry in pack_index.values()}
    for path in (OUT / 'packs').glob('*.json'):
        if path.relative_to(OUT).as_posix() not in current_files:
            path.unlink()

    # Research-side merged views.
    pretty(DATA / "locations" / "locations.json", {"generated": True, "locations": [location for location in locations]})
    pretty(DATA / "locations" / "historical_names.json", {"generated": True, "names": {
        location["id"]: {"local": location.get("names", []), "ru": location.get("names_ru", []), "alt": location.get("alt_names", [])}
        for location in data.locations.values()}})
    pretty(DATA / "locations" / "historical_boundaries.json", {"generated": True, "note": "Временные связи «место → родитель»; суверенитет — верхнее государство цепочки на дату.", "relations": {
        location["id"]: {"parents": location.get("parents", []), "occupations": location.get("occupations", []),
                         "valid_from": location.get("valid_from"), "valid_to": location.get("valid_to")}
        for location in data.locations.values()}})
    pretty(DATA / "sources" / "source_registry.json", {"generated": True, "sources": [
        {key: value for key, value in source.items() if not key.startswith("_")} for source in data.sources.values()]})
    # Expansion event/context translations travel with their geographic pack, not with the initial app bundle.
    dump(ROOT / "src" / "i18n" / "en.world.generated.json", english_catalog(data,
         [row for row in exported if not strict_archive_record(row)],
         [row for row in contexts if not strict_archive_record(row)]))
    (ROOT / "docs" / "ARCHIVE_QUALITY_REPORT.md").write_text(archive_quality_report(data, exported, contexts, ready), encoding="utf-8")
    (ROOT / "docs" / "LOCAL_SOURCE_REGISTRY.md").write_text(local_source_registry(data, exported, contexts), encoding="utf-8")
    (ROOT / "docs" / "COVERAGE_REPORT.md").write_text(report(data, data.events, exported, contexts, cover, data.sources), encoding="utf-8")
    print(f"Exported {len(exported)} events, {len(contexts)} contexts, {len(pack_index)} packs, {len(locations)} locations to {OUT}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

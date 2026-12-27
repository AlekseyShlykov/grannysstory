"""Coverage of the 12-country expansion: per city local events, primary share, periods, gaps, everyday contexts.

  python3 scripts/research/coverage12.py --country AU     quick table for one country (no files written)
  python3 scripts/research/coverage12.py --write          docs/EXPANSION_12_COVERAGE.md for all twelve
Reads authored JSON only; no network, no database.
"""
import argparse
import datetime as dt
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'scripts/historical-data/lib'))
from dataset import Dataset, event_span, period_start, period_end  # noqa: E402
from primary_evidence import PERIODS, STANDARD, applies, has_primary, share  # noqa: E402

PLAN = {
    'AU': ('Австралия', ['au-sydney', 'au-melbourne', 'au-brisbane']),
    'NG': ('Нигерия', ['ng-lagos', 'ng-ibadan', 'ng-suleja', 'ng-abuja']),
    'TH': ('Таиланд', ['th-bangkok', 'th-chiang-mai', 'th-phuket']),
    'MA': ('Марокко', ['ma-casablanca', 'ma-rabat', 'ma-marrakech']),
    'AR': ('Аргентина', ['ar-buenos-aires', 'ar-cordoba', 'ar-rosario']),
    'ZA': ('ЮАР', ['za-johannesburg', 'za-cape-town', 'za-durban']),
    'HU': ('Венгрия', ['hu-budapest', 'hu-debrecen', 'hu-szeged']),
    'AT': ('Австрия', ['at-wien', 'at-graz', 'at-innsbruck']),
    'CL': ('Чили', ['cl-santiago', 'cl-valparaiso', 'cl-concepcion']),
    'IR': ('Иран', ['ir-tehran', 'ir-isfahan', 'ir-shiraz']),
    'RU': ('Россия', ['ru-tomsk', 'ru-vladivostok']),
    'PH': ('Филиппины', ['ph-manila', 'ph-cebu', 'ph-davao']),
}
TARGET = {'local': 40, 'regional': 25, 'contexts': 25}
DECADES = range(1900, 2030, 10)


def period_name(index):
    return f'{PERIODS[index][0]}–{PERIODS[index][1]}'


def decades_of(event):
    first, last = event_span(event)
    return range(max(first.year, 1900) // 10 * 10, min(last.year, 2020) // 10 * 10 + 1, 10)


def ancestors(data, place):
    """Intervals of actual membership, including changes within a calendar year."""
    intervals = {}

    def visit(node, first, last, path):
        if node in path or node == 'world' or last < first:
            return
        if node != place:
            intervals.setdefault(node, []).append((first, last))
        location = data.locations[node]
        if location['type'] in {'colony', 'protectorate'}:
            return
        for parent in location.get('parents', []):
            visit(parent['id'], max(first, period_start(parent.get('from'))),
                  min(last, period_end(parent.get('to'))), path | {node})

    visit(place, dt.date(1900, 1, 1), dt.date(2020, 12, 31), set())
    return intervals


def reaches(event, chain, wanted):
    places = set(event.get('location_ids', [])) & wanted
    if not places:
        return False
    first, last = event_span(event)
    return any(first <= end and last >= start for place in places for start, end in chain[place])


def city_row(data, city, manifest):
    location = data.locations.get(city)
    if not location:
        return None
    own = [event for event in data.events if city in event.get('location_ids', []) and applies(event)]
    verified = [event for event in own if event.get('verification_status') == 'verified']
    chain = ancestors(data, city)
    above = set(chain)
    states = {key for key in above if data.locations[key]['type'] in {'state', 'colony', 'protectorate', 'vassal_state'}}
    regional = [event for event in data.events if event.get('verification_status') == 'verified' and applies(event)
                and reaches(event, chain, above - states)]
    national = [event for event in data.events if event.get('verification_status') == 'verified'
                and reaches(event, chain, states)]
    contexts = [row for row in data.contexts if row.get('location_id') == city and row.get('verification_status') == 'verified']
    covered = {index for index, (first, last) in enumerate(PERIODS) for event in verified if first <= event_span(event)[0].year <= last}
    usable = {decade: len({event['id'] for event in verified + regional + national if not event.get('sensitive') and decade in decades_of(event)})
              for decade in DECADES}
    primary = share(verified, data.sources)
    return {'city': city, 'local': len(verified), 'needsReview': len(own) - len(verified), 'primary': primary['primary'],
            'primaryShare': primary['percentage'], 'regional': len(regional), 'national': len(national), 'contexts': len(contexts),
            'periods': sorted(covered), 'missingPeriods': [period_name(index) for index in range(len(PERIODS)) if index not in covered],
            'missingLocalDecades': [decade for decade in DECADES if not any(decade in decades_of(event) for event in verified)],
            'thinDecades': [decade for decade, count in usable.items() if count < 2],
            'withoutPrimary': [event['id'] for event in verified if not has_primary(event, data.sources)],
            'geography': location.get('geography_review'), 'narrative': location.get('narrative_review'),
            'readiness': manifest.get(city, {}).get('readiness', 'not exported')}


def country_share(data, code):
    rows = [event for event in data.events if code in event.get('country_codes', []) and applies(event)]
    if code == 'RU':
        rows = [event for event in rows if event.get('research_standard') == STANDARD]
    return share(rows, data.sources)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--country')
    parser.add_argument('--write', action='store_true')
    args = parser.parse_args()
    data = Dataset().load()
    manifest_path = ROOT / 'public/data/world/manifest.json'
    manifest = json.loads(manifest_path.read_text()).get('coverage', {}) if manifest_path.exists() else {}
    lines = ['# Расширение на 12 стран и 35 городов: покрытие', '',
             f'Сгенерирован `scripts/research/coverage12.py --write` {dt.date.today().isoformat()}. Период 1900–2020. '
             'Доля первичных документов = проверенные местные события, у которых прочитан документ своей эпохи, / все проверенные местные события города; '
             'унаследованные национальные события в неё не входят. Минимум 55%, цель 70%. '
             f'Ориентиры на город: {TARGET["local"]} местных событий, {TARGET["regional"]} региональных, {TARGET["contexts"]} записей о повседневности. '
             'Это ориентиры, а не квоты: недобор показан как есть.', '']
    everything = {}
    for code, (name, cities) in PLAN.items():
        if args.country and code != args.country.upper():
            continue
        total = country_share(data, code)
        everything.update({event['id']: event for event in data.events if code in event.get('country_codes', []) and applies(event)
                           and (code != 'RU' or event.get('research_standard') == STANDARD)})
        lines += [f'## {name}', '', f'По стране: {total["verified"]} событий, первичные документы {total["primary"]} ({total["percentage"]}%).', '',
                  '| Город | Местных | Первичных | Доля | Региональных | Повседневность | Нет периодов | Нет местных десятилетий | Десятилетия с <2 событиями | На проверке | Состояние |',
                  '|---|---|---|---|---|---|---|---|---|---|---|']
        for city in cities:
            row = city_row(data, city, manifest)
            if not row:
                lines.append(f'| {city} | 0 | 0 | — | 0 | 0 | все | все | все | 0 | not started |')
                continue
            cells = [city, row['local'], row['primary'], '—' if row['primaryShare'] is None else f"{row['primaryShare']}%", row['regional'], row['contexts'],
                     ', '.join(row['missingPeriods']) or '—', ', '.join(map(str, row['missingLocalDecades'])) or '—',
                     ', '.join(map(str, row['thinDecades'])) or '—', row['needsReview'], row['readiness']]
            lines.append('| ' + ' | '.join(map(str, cells)) + ' |')
            if args.country and row['withoutPrimary']:
                print(f"{city}: без первичного документа: {', '.join(row['withoutPrimary'])}", file=sys.stderr)
        lines.append('')
    if not args.country:
        total = share(everything.values(), data.sources)
        lines += ['## Всё расширение', '', f'{total["verified"]} событий, первичные документы {total["primary"]} ({total["percentage"]}%).', '']
    text = '\n'.join(lines)
    if args.write and not args.country:
        (ROOT / 'docs/EXPANSION_12_COVERAGE.md').write_text(text, encoding='utf-8')
    print(text)


if __name__ == '__main__':
    main()

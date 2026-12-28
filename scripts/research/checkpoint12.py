"""Verify the twelve-country export independently of the earlier six-country journal."""
import hashlib
import json
import sqlite3

from coverage12 import ROOT, PLAN, STANDARD, Dataset, city_row, country_share, event_span, share

PROGRESS = ROOT / 'research_progress/expansion12'
PUBLIC = ROOT / 'public/data/world'


def digest(data):
    return hashlib.sha256(data).hexdigest()


def require(condition, message):
    if not condition:
        raise ValueError(message)


def verify_baseline():
    """Compare the pre-expansion JSON, allowing appended entries in three shared registries."""
    baseline = json.loads((PROGRESS / 'baseline.json').read_text())
    old = {}
    for path in baseline['files']:
        value = json.loads((ROOT / path).read_text())
        if path in baseline['extensions']:
            entry = baseline['extensions'][path]
            key, length = entry['key'], entry['length']
            rows = value[key]
            value[key] = dict(list(rows.items())[:length]) if isinstance(rows, dict) else rows[:length]
        old[path] = value
    require(digest(json.dumps(old, sort_keys=True, separators=(',', ':')).encode()) == baseline['sha256'],
            'Pre-expansion records changed since ' + baseline['commit'])
    return len(old)


def main():
    old_count = verify_baseline()
    data = Dataset.load()
    world = json.loads((PUBLIC / 'manifest.json').read_text())
    countries = set(PLAN) - {'RU'}
    events = [row for row in data.events if countries.intersection(row.get('country_codes', []))
              or ('RU' in row.get('country_codes', []) and row.get('research_standard') == STANDARD)]
    contexts = [row for row in data.contexts if row.get('country_code') in countries
                or (row.get('country_code') == 'RU' and row.get('research_standard') == STANDARD)]
    for row in events + contexts:
        if 'start_date' in row:
            start, end = (d.year for d in event_span(row))
            urls = [e.get('url', '') for e in row.get('evidence', [])]
            require(any('wikipedia.org' not in url and url for url in urls), row['id'])
        else:
            start, end = int(row['period_start']), int(row['period_end'])
        require(row['verification_status'] == 'verified' and 1900 <= start <= end <= 2020, row['id'])

    ids = {'events': set(), 'contexts': set()}
    for entry in list(world['packs'].values()) + [world['locations'], world['sources']]:
        raw = (PUBLIC / entry['file']).read_bytes()
        require(digest(raw) == entry['sha256'], 'Checksum mismatch in ' + entry['file'])
        if entry['file'].startswith('packs/'):
            pack = json.loads(raw)
            for key, seen in ids.items():
                seen.update(item['id'] for item in pack[key])
    with sqlite3.connect((ROOT / 'data/research/historical.sqlite').as_uri() + '?mode=ro', uri=True) as db:
        require(db.execute('PRAGMA integrity_check').fetchall() == [('ok',)], 'SQLite integrity check failed')
        for table, rows in [('events', events), ('contexts', contexts)]:
            wanted = {row['id'] for row in rows}
            actual = {row[0] for row in db.execute('SELECT id FROM ' + table)}
            require(len(wanted) == len(rows) and wanted <= actual and wanted <= ids[table],
                    'Duplicate or missing records in ' + table)

    tasks = json.loads((PROGRESS / 'tasks.json').read_text())
    registry = json.loads((PUBLIC / world['locations']['file']).read_text())['locations']
    destinations = {row['id'] for row in registry if row.get('migrationFromYear') and not row.get('researchOnly')}
    require(set(tasks['migrationOnly']) == destinations, 'Late migration destinations changed')
    cities = []
    for code, (_, group) in PLAN.items():
        require(country_share(data, code)['meets55Percent'], code)
        starts = set(group) - {'ng-abuja'}
        require(set(tasks['cities'][code]) == starts, 'Unexpected start cities in ' + code)
        for city in sorted(starts):
            row = city_row(data, city, world['coverage'])
            require(row and row['readiness'] == 'supported' and row['local'] >= 15 and not row['needsReview']
                    and row['primary'] * 100 >= 55 * row['local'] and not row['missingPeriods']
                    and row['contexts'] >= 6, 'City coverage failed for ' + city)
            cities.append(city)
    total = share(events, data.sources)
    result = {'schema': 1, 'baselineFilesPreserved': old_count, 'verifiedEvents': total['verified'],
              'primary': total['primary'], 'percentage': total['percentage'], 'contexts': len(contexts),
              'startCities': cities, 'manifestSha256': digest((PUBLIC / 'manifest.json').read_bytes())}
    target = PROGRESS / 'export.json'
    target.with_suffix('.tmp').write_text(json.dumps(result, indent=2) + '\n')
    target.with_suffix('.tmp').replace(target)
    print(f'Checked {old_count} pre-expansion files, {len(cities)} cities, {len(events)} events, {len(contexts)} contexts')


if __name__ == '__main__':
    main()

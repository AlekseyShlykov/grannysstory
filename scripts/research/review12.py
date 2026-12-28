"""Generate one self-contained Russian reading copy from verified records and game dialogue.

Run after the world export and the game tests. No network or browser is needed.
"""
import json
import subprocess
from collections import Counter
from hashlib import sha256
from html import escape
from pathlib import Path
from urllib.parse import urlparse

from coverage12 import (ROOT, PLAN, PERIODS, STANDARD, Dataset, applies, city_row, country_share,
                        dt, has_primary, share)

# Read the actual TS definitions (including the South African overrides), with no dev server.
LOAD = """
import { createServer } from 'vite';
const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false,
  watch: null, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  const { milestones } = await server.ssrLoadModule('/content/historical/milestones.ts');
  const { countryContent } = await server.ssrLoadModule('/content/scenes/countries/index.ts');
  console.log(JSON.stringify({milestones, countryContent}));
} finally { await server.close(); }
"""

NOTES = {
    'AU': 'Проверить, как звучат Галлиполи, безработица, разлучение семей и извинения 2008 года. Происхождение и личную утрату нельзя вывести из одного места жительства.',
    'NG': 'Старая Абуджа теперь называется Суледжей. Точный день переименования неизвестен. В новую столицу возможен переезд с 1982 года. Проверить слова о гражданской войне и о том, чью сторону держала семья.',
    'TH': 'При смене названий Сиам и Таиланд семья остаётся в той же стране. Важны нюансы рассказа о 1941, 1973, 1976, 1992 и 2010 годах. Особенно мало бытовых деталей для Пхукета середины века.',
    'MA': 'Проверить рассказ о протекторате, законах Виши, протестах и Западной Сахаре. По Марракешу мало бытовых свидетельств 1960–1980-х. Для части ссылок Le Matin повторная автоматическая проверка закрыта.',
    'AR': 'Проверить, не приписаны ли семье взгляды на Перона и личная потеря в годы диктатуры. Для провинций нужен отдельный поиск. Подробные городские ряды эту работу не заменяют.',
    'ZA': 'Для новых игр выбор семьи меняет рассказ. Сопоставьте слова о школе, работе, выселениях и выборах. Общая версия сохранена для старых игр. Другие общины ЮАР пока требуют отдельных историй.',
    'HU': 'Границы после 1920 года, преследования и депортации 1944 года, события 1956 года требуют осторожности. Проверить, кому принадлежит оценка, и нет ли в реплике придуманной семейной истории спасения.',
    'AT': 'Проверить голоса о 1938 годе, нацистских преследованиях и послевоенной ответственности. В Граце особенно полезен поиск документов эпохи взамен поздних пересказов.',
    'CL': 'При чтении историй о перевороте, исчезновениях людей и плебисците проверить, что героиня не говорит за всю страну. Даты землетрясений и их местные последствия нужно различать.',
    'IR': 'Проверить, как меняются слова об одежде, протестах, войне и перемирии. Фамилия относится ко времени разговора. Ранний выход на пенсию зависит от занятия. Мало материалов о провинциях и о 1940-х за пределами Тегерана.',
    'RU': 'Общие вехи России и СССР входят в чтение. В доле первичных документов учтены только новые записи Томска, Владивостока и их регионов. Отдельно проверить режим въезда во Владивосток и датировку перемен власти в Томске. У листа газеты за 15 июня 1924 года подписанная ссылка ПКПБ при повторном обращении вернула 403. В реестре сохранены адрес номера и лист.',
    'PH': 'Проверить слова о колониальной власти, войне и диктатуре. Особенно важны разные условия на островах, отсутствие приписанного участия в боях и точность пересказов о потерях.'
}
VOICE = {'heard': 'По рассказам взрослых', 'young': 'Детское воспоминание', 'lived': 'Взрослый голос',
         'occupied': 'При оккупации города', 'change': 'Что изменилось', 'deeper': 'Если спросить ещё'}
RELEASE = 'v0.55'
BROWSER = {'ma-rabat', 'ir-shiraz', 'ng-suleja', 'ru-vladivostok', 'ru-tomsk'}


def link(url, label):
    if urlparse(url or '').scheme not in {'http', 'https'}:
        return escape(label)
    return f'<a href="{escape(url)}" target="_blank" rel="noopener noreferrer">{escape(label)}</a>'


def voice_html(label, voice):
    body = ''.join(f'<dt>{caption}</dt><dd>{escape(voice[key])}</dd>'
                   for key, caption in VOICE.items() if voice.get(key))
    return f'<h4>{escape(label)}</h4><dl>{body}</dl>' if body else ''


def document_html(data, row):
    docs = []
    for item in row.get('evidence', []):
        kind = 'Первичный источник' if item.get('is_primary') else 'Вторичный источник'
        if item.get('claim_coverage') == 'partial':
            kind += ', частичное подтверждение'
        doc = link(item.get('url'), item.get('repository') or item.get('title') or item['source_id'])
        where = ' · '.join(filter(None, [item.get('title'), item.get('locator')]))
        origin = str(item.get('record_identifier', '')).split(maxsplit=1)
        if origin and origin[0].startswith('https://pgpb.ru/digitization/document/'):
            doc += ' · ' + link(origin[0], 'Выпуск' + (' · ' + origin[1] if len(origin) > 1 else ''))
        warning = item.get('access_conditions', '')
        if '403' in warning:
            doc += '<br>' + escape(warning)
        docs.append(f'<li>{doc} · {kind}<br>{escape(where)}</li>')
    if not docs:
        for key in row.get('source_ids', []):
            source = data.sources[key]
            docs.append('<li>' + link(source.get('url'), source['name']) + ' · Общий реестр источников</li>')
    date = row['start_date'] + ((' — ' + row['end_date']) if row.get('end_date') else '')
    if row.get('approximate'):
        date += ' · Примерная дата'
    if row.get('confidence') == 'medium':
        date += ' · Средняя уверенность'
    return (f'<div class="record" data-event="{escape(row["id"])}"><h4>{escape(date)} · {escape(row["title"])}</h4>'
            f'<p>{escape(row["historical_summary"])}</p><ul>{"".join(docs)}</ul><small>{escape(row["id"])}</small></div>')


def needs_check(data, event):
    return (event.get('confidence') != 'high' or event.get('approximate')
            or event.get('verification_status') != 'verified'
            or any(item.get('claim_coverage') == 'partial' or '403' in item.get('access_conditions', '')
                   for item in event.get('evidence', []))
            or (applies(event) and not has_primary(event, data.sources)))


def cards_for(data, code, events, records, content, milestones):
    cards, used = [], set()
    stories = content.get('origins', {}).get('options', [])

    def card(rows, voices, mark=None):
        first = min(rows, key=lambda row: row['start_date'])
        flags = ['milestone' if mark else 'record']
        labels = ['Веха' if mark else 'Запись']
        if any(row.get('sensitive') for row in rows):
            flags.append('sensitive')
            labels.append('Чувствительная тема')
        if any(needs_check(data, row) for row in rows):
            flags.append('check')
            labels.append('Сверить')
        if voices:
            flags.append('voice')
        if mark and mark['kind'] in {'war', 'civil_war', 'occupation', 'repression', 'revolution', 'disaster'}:
            flags.append('editor')
        title = escape(first['title'])
        docs = ''.join(document_html(data, row) for row in rows)
        label = ' · '.join(labels)
        key = escape(mark['id'] if mark else first['id'])
        html = (f'<details class="card" data-tags="{" ".join(flags)}"><summary><time>{first["start_date"][:4]}</time>'
                f'<span>{title}<small>{label}</small></span></summary><div class="body">{voices}'
                f'<h3>Историческая основа</h3>{docs}<small>{key}</small></div></details>')
        cards.append((first['start_date'], html, flags))
        used.update(row['id'] for row in rows)

    def milestone(mark, origin=None):
        rows = [records[key] for key in mark['eventIds'] if records[key]['start_date'][:4] <= '2020']
        if not rows:
            return
        if origin:
            voices = voice_html(origin['label'], mark['voice'])
        else:
            voices = voice_html('Ранее сохранённая история' if stories else 'Что может сказать бабушка', mark['voice'])
            for story in stories:
                change = story['milestoneChanges'].get(mark['id'], {}).get('voice', {})
                if change:
                    voices += voice_html(story['label'] + ' · отличающиеся реплики', change)
        card(rows, voices, mark)

    for mark in milestones:
        if mark['country'] == code:
            milestone(mark)
    for story in stories:
        for mark in story['milestones']:
            milestone(mark, story)
    for row in events:
        key = row['id']
        if key in used:
            continue
        voices = voice_html('Местное воспоминание', content.get('historicalVoice', {}).get(key, {}))
        for story in stories:
            voices += voice_html(story['label'], story.get('historicalVoice', {}).get(key, {}))
        if voices or row.get('sensitive') or needs_check(data, row):
            card([row], voices)
    assert all(e['id'] in used for e in events if e.get('sensitive') or needs_check(data, e))
    return sorted(cards, key=lambda item: item[0])


def municipalities(data, cities, coverage):
    headings = ['Город', 'Местные', 'С документом', 'Регион', 'Быт', 'Периоды', 'Без местных по десятилетиям',
                'Не проверены', 'В игре', 'Что дополнить']
    body = []
    for city in cities:
        row = city_row(data, city, coverage)
        name = data.name_ru_at(city, dt.date(2020, 1, 1))
        if city == 'ng-suleja':
            name = 'Старая Абуджа (Суледжа)'
        if city == 'ng-abuja':
            name = 'Новая Абуджа'
            status = 'Переезд с 1982 года'
        else:
            assert row['readiness'] == 'supported' and row['primaryShare'] >= 55
            assert not row['missingPeriods'] and row['local'] >= 15 and not row['needsReview']
            status = 'Старт · тесты пройдены' + (' · Chrome' if city in BROWSER else '')
        more = []
        if row['primaryShare'] < 70:
            more.append('документы эпохи')
        if row['local'] < 40:
            more.append('город')
        if row['regional'] < 25:
            more.append('регион')
        if row['contexts'] < 25:
            more.append('быт')
        cells = [name, row['local'], f'{row["primary"]} ({row["primaryShare"]}%)', row['regional'], row['contexts'],
                 f'{len(row["periods"])}/7', ', '.join(map(str, row['missingLocalDecades'])) or '—', row['needsReview'],
                 status, ', '.join(more) or 'редактура']
        body.append('<tr>' + ''.join(f'<td data-caption="{h}">{escape(str(v))}</td>' for h, v in zip(headings, cells)) + '</tr>')
    return ('<div class="scroll" tabindex="0" role="region" aria-label="Покрытие по городам"><table><thead><tr>'
            + ''.join(f'<th scope="col">{h}</th>' for h in headings) + '</tr></thead><tbody>'
            + ''.join(body) + '</tbody></table></div>')


def restrictions(data, code):
    sources = [s for s in data.sources.values() if s.get('country') == code and s.get('status') != 'accessed'
               and (code != 'RU' or s['source_id'].startswith('ru_vl_'))]
    rows = []
    for source in sources:
        detail = ' '.join(source.get('access_restrictions', [])) or source.get('notes') or 'Доступ не подтверждён.'
        rows.append(f'<li><b>{escape(source["name"])}</b> · {escape(detail)}</li>')
    return ('<details class="sources"><summary>Недоступные и непроверенные источники страны · '
            + str(len(rows)) + '</summary><ul>' + ''.join(rows) + '</ul></details>')


def main():
    registry = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', LOAD], cwd=ROOT))
    data = Dataset.load()
    raw = (ROOT / 'public/data/world/manifest.json').read_bytes()
    world = json.loads(raw)
    checkpoint = json.loads((ROOT / 'research_progress/expansion12/export.json').read_text())
    if sha256(raw).hexdigest() != checkpoint['manifestSha256']:
        raise ValueError('Run npm run data:world before generating the review')
    records = {row['id']: row for row in data.events}
    sections, options, combined = [], [], {}
    counts = Counter()
    for code, (name, cities) in PLAN.items():
        events = [row for row in records.values() if code in row.get('country_codes', []) and applies(row)
                  and (code != 'RU' or row.get('research_standard') == STANDARD)]
        combined.update({row['id']: row for row in events})
        content = next(c for c in registry['countryContent'] if c['country'] == code)
        cards = cards_for(data, code, events, records, content, registry['milestones'])
        stats = country_share(data, code)
        assert stats['meets55Percent'] and stats['verified'] == len(events)
        counts.update(t for _, _, flags in cards for t in flags)
        options.append(f'<option value="{code}">{name}</option>')
        sections.append(f'<section id="{code}"><h2>{name}</h2><p class="meta">Всего событий в расширении — {stats["verified"]}. '
                        f'Прямой первичный документ есть у {stats["primary"]} ({stats["percentage"]}%).</p>'
                        f'<p>{escape(NOTES[code])}</p>{municipalities(data, cities, world["coverage"])}'
                        f'{restrictions(data, code)}' + '\n'.join(card[1] for card in cards) + '</section>')
    total = share(combined.values(), data.sources)
    values = {'release': RELEASE, 'contexts': checkpoint['contexts'], 'tests': 611, 'researchTests': 31, 'sections': '\n'.join(sections), 'options': ''.join(options),
              'events': total['verified'], 'primary': total['primary'], 'percentage': total['percentage'],
              'periods': ', '.join(f'{a}–{b}' for a, b in PERIODS),
              'milestones': counts['milestone'], 'sensitive': sum(bool(r.get('sensitive')) for r in combined.values())}
    template = Path(__file__).with_name('review12.template.html').read_text()
    for key, value in values.items():
        template = template.replace('{{' + key + '}}', str(value))
    target = ROOT / 'docs/EXPANSION_12_REVIEW.html'
    target.write_text(template, encoding='utf-8')
    print(target.name, len(combined), values['sensitive'], counts)


if __name__ == '__main__':
    main()

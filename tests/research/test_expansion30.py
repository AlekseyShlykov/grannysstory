"""Independently check the dates and evidence behind new city checkpoints."""
import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'scripts/historical-data/lib'))
from dataset import Dataset, event_span
from primary_evidence import evidence_errors, PERIODS, share, STANDARD


class ExpansionEvidence:
    @classmethod
    def setUpClass(cls):
        cls.data = Dataset.load()
        cls.events = [e for e in cls.data.events if cls.code.upper() in e['country_codes']]
        cls.contexts = [c for c in cls.data.contexts if c['country_code'] == cls.code.upper()]
        cls.report = json.loads((ROOT / 'research_progress/expansion30' / cls.code / 'checkpoint.json').read_text())

    def test_source_links_and_evidence(self):
        for row in self.events + self.contexts:
            self.assertEqual(row.get('research_standard'), STANDARD, row['id'])
            if row['verification_status'] != 'verified':
                continue
            self.assertTrue(row['evidence'], row['id'])
            for doc in row['evidence']:
                self.assertEqual(evidence_errors(doc, self.data.sources), [], row['id'])
                self.assertIn(doc['source_id'], row['source_ids'])
                self.assertEqual(doc['repository'], self.data.sources[doc['source_id']]['repository'])
                if doc['is_primary']:
                    self.assertTrue(doc['reviewed_content'])
                    self.assertTrue(doc.get('locator') or doc.get('record_identifier'))

    def test_city_coverage_independent_of_region_and_country(self):
        verified = [e for e in self.events if e['verification_status'] == 'verified']
        self.assertEqual(sorted(e['id'] for e in verified), self.report['verified_event_ids'])
        self.assertEqual(len({e['id'] for e in verified}), len(verified))
        self.assertEqual(share(verified, self.data.sources), self.report['country'])
        self.assertTrue(self.report['country']['meets55Percent'])
        for place in (self.cities if self.code == "us" else [self.code, *self.cities]):
            rows = [e for e in verified if e['location_ids'] == [place]]
            years = [event_span(e)[0].year for e in rows]
            for start, end in PERIODS:
                self.assertTrue(any(start <= y <= end for y in years), (place, start))
            if place == self.code:
                continue
            self.assertTrue(all(e['geographic_scope'] == 'municipal' for e in rows))
            city = self.report['coverage'][place]
            primary = {e['id'] for e in rows if any(d['is_primary'] and d.get('claim_coverage', 'direct') == 'direct'
                                                    for d in e['evidence'])}
            self.assertEqual(len(rows), city['verified'])
            self.assertEqual(sorted(primary), city['primaryIds'])
            self.assertGreaterEqual(100 * len(primary), 55 * len(rows))
            self.assertEqual(round(100 * len(primary) / len(rows), 2), city['percentage'])
            self.assertEqual(sum(c['location_id'] == place and c['verification_status'] == 'verified'
                                 for c in self.contexts), city['contexts'])


class MexicoArchiveTests(ExpansionEvidence, unittest.TestCase):
    code = 'mx'
    cities = ['mx-mexico-city', 'mx-guadalajara', 'mx-monterrey']


class BelgiumArchiveTests(ExpansionEvidence, unittest.TestCase):
    code = 'be'
    cities = ['be-brussels', 'be-antwerp', 'be-ghent']

    def test_parallel_names(self):
        rows = json.loads((ROOT / 'data/locations/be.json').read_text())['locations']
        for city, fr, nl in zip(self.cities, ['Bruxelles', 'Anvers', 'Gand'], ['Brussel', 'Antwerpen', 'Gent']):
            row = next(item for item in rows if item['id'] == city)
            self.assertEqual({name['lang']: name['name'] for name in row['names']}, {'fr': fr, 'nl': nl})


class CityPlanTests(unittest.TestCase):
    def test_revised_us_scope(self):
        plan = json.loads((ROOT / 'research_progress/expansion30/plan.json').read_text())
        self.assertCountEqual(plan['US'], [
            'us-honolulu', 'us-new-orleans', 'us-los-angeles', 'us-seattle',
            'us-denver', 'us-las-vegas', 'us-dallas', 'us-miami',
        ])
        self.assertEqual(len({city for group in plan.values() for city in group}), 35)


class NetherlandsArchiveTests(ExpansionEvidence, unittest.TestCase):
    code = 'nl'
    cities = ['nl-amsterdam', 'nl-rotterdam', 'nl-utrecht']

    def test_city_limits_preserve_the_city(self):
        for event_id, city, day in [('nl-utrecht-expansion', 'nl-utrecht', '1954-01-01'),
                                    ('nl-utrecht-merger', 'nl-utrecht', '2001-01-01'),
                                    ('nl-rotterdam-rozenburg', 'nl-rotterdam', '2010-03-18')]:
            row = next(event for event in self.events if event['id'] == event_id)
            self.assertEqual(row['location_ids'], [city])
            self.assertEqual(row['start_date'], day)
            self.assertEqual(row['category'], 'border_administrative')
            self.assertEqual(share([row], self.data.sources)['primary'], 1)


class UnitedStatesCityTests(ExpansionEvidence, unittest.TestCase):
    code = "us"
    cities = json.loads((ROOT / "research_progress/expansion30/plan.json").read_text())["US"]

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        # The older national and regional files predate the new evidence schema.
        cls.events = [e for e in cls.events if e.get("research_standard") == STANDARD]
        cls.contexts = [c for c in cls.contexts if c.get("research_standard") == STANDARD]

    def test_only_new_cities_and_their_parents(self):
        self.assertEqual(self.report["national"], 0)
        self.assertEqual({e["location_ids"][0] for e in self.events if e["geographic_scope"] == "municipal"},
                         set(self.cities))
        for city in self.cities:
            self.assertGreater(self.report["coverage"][city]["regional"], 0)
            self.assertEqual(self.report["coverage"][city]["state"], "supported")

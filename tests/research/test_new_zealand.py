"""Independently check the dates and evidence behind the NZ checkpoint."""
import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'scripts/historical-data/lib'))
from dataset import Dataset, event_span
from primary_evidence import evidence_errors, PERIODS, share, STANDARD


class NewZealandArchiveTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = Dataset.load()
        cls.events = [e for e in cls.data.events if 'NZ' in e['country_codes']]
        cls.contexts = [c for c in cls.data.contexts if c['country_code'] == 'NZ']
        cls.report = json.loads((ROOT / 'research_progress/expansion30/nz/checkpoint.json').read_text())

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

    def test_te_ara_description_is_secondary(self):
        event = next(e for e in self.events if e['id'] == 'nz-reo')
        descriptions = [d for d in event['evidence'] if d['source_id'] == 'nz_teara']
        self.assertTrue(descriptions)
        self.assertFalse(any(d['is_primary'] for d in descriptions))
        self.assertEqual(share([dict(event, evidence=descriptions)], self.data.sources)['primary'], 0)
        self.assertEqual(share([event, event], self.data.sources)['primary'], 1)

    def test_city_coverage_independent_of_region_and_country(self):
        verified = [e for e in self.events if e['verification_status'] == 'verified']
        self.assertEqual(sorted(e['id'] for e in verified), self.report['verified_event_ids'])
        self.assertEqual(len({e['id'] for e in verified}), len(verified))
        self.assertEqual(share(verified, self.data.sources), self.report['country'])
        self.assertTrue(self.report['country']['meets55Percent'])
        for place in ('nz', 'nz-auckland', 'nz-wellington', 'nz-christchurch'):
            rows = [e for e in verified if e['location_ids'] == [place]]
            years = [event_span(e)[0].year for e in rows]
            for start, end in PERIODS:
                self.assertTrue(any(start <= y <= end for y in years), (place, start))
            if place == 'nz':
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

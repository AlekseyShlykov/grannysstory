"""Check the Canadian release against source records, independently of inherited coverage."""
import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'scripts/historical-data/lib'))
from dataset import Dataset, event_span
from primary_evidence import evidence_errors, PERIODS, share, STANDARD


class CanadaArchiveTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = Dataset.load()
        cls.events = [e for e in cls.data.events if 'CA' in e['country_codes']]
        cls.contexts = [c for c in cls.data.contexts if c['country_code'] == 'CA']
        cls.report = json.loads((ROOT / 'research_progress/expansion30/ca/checkpoint.json').read_text())

    def test_records_have_traceable_documents(self):
        for row in self.events + self.contexts:
            self.assertEqual(row.get('research_standard'), STANDARD, row['id'])
            if row['verification_status'] != 'verified':
                continue
            self.assertTrue(row['evidence'], row['id'])
            self.assertTrue(any("wikipedia.org" not in doc["url"] for doc in row["evidence"]))
            for doc in row['evidence']:
                self.assertEqual(evidence_errors(doc, self.data.sources), [], row['id'])
                self.assertIn(doc['source_id'], row['source_ids'])
                self.assertEqual(doc['repository'], self.data.sources[doc['source_id']]['repository'])
                if doc['is_primary']:
                    self.assertTrue(doc['reviewed_content'])
                    self.assertTrue(doc.get('locator') or doc.get('record_identifier'))

    def test_count_only_distinct_directly_supported_events(self):
        verified = [e for e in self.events if e['verification_status'] == 'verified']
        self.assertEqual(sorted(e['id'] for e in verified), self.report['verified_event_ids'])
        self.assertEqual(len({e['id'] for e in verified}), len(verified))
        self.assertEqual(share(verified, self.data.sources), self.report['country'])
        self.assertTrue(self.report['country']['meets55Percent'])
        for city in ('ca-montreal', 'ca-toronto', 'ca-vancouver'):
            local = [e for e in verified if e['location_ids'] == [city] and e['geographic_scope'] == 'municipal']
            reported = self.report['coverage'][city]
            primary = {e['id'] for e in local if any(d['is_primary'] and d.get('claim_coverage', 'direct') == 'direct'
                                                       for d in e['evidence'])}
            self.assertEqual(len(local), reported['verified'])
            self.assertEqual(sorted(primary), reported['primaryIds'])
            self.assertGreaterEqual(100 * len(primary), 55 * len(local))
            self.assertEqual(round(100 * len(primary) / len(local), 2), reported['percentage'])
            self.assertEqual(sum(c['location_id'] == city and c['verification_status'] == 'verified'
                                 for c in self.contexts), reported['contexts'])

    def test_colour_tv_chronicle_alone_does_not_establish_the_full_claim(self):
        row = next(e for e in self.events if e['id'] == 'ca-colour-1966')
        partial = [d for d in row['evidence'] if d.get('claim_coverage') == 'partial']
        self.assertTrue(partial)
        self.assertEqual(share([dict(row, evidence=partial)], self.data.sources)['primary'], 0)
        self.assertEqual(share([row, row], self.data.sources)['primary'], 1)

    def test_seven_periods_at_both_scales(self):
        for place in ('ca', 'ca-montreal', 'ca-toronto', 'ca-vancouver'):
            years = [event_span(e)[0].year for e in self.events
                     if e['location_ids'] == [place] and e['verification_status'] == 'verified']
            for start, end in PERIODS:
                self.assertTrue(any(start <= y <= end for y in years), (place, start))

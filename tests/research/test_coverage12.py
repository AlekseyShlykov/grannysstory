import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'scripts/research'))
from coverage12 import Dataset, ancestors, reaches


class CoverageIntervalsTests(unittest.TestCase):
    def test_mid_year_change_in_tomsk(self):
        chain = ancestors(Dataset.load(), 'ru-tomsk')
        for area, before in [('ru-novosibirsk-oblast', True), ('ru-tomsk-oblast', False)]:
            for day, expected in [('1944-08-12', before), ('1944-08-13', not before), ('1944', True)]:
                event = {'start_date': day, 'location_ids': [area]}
                self.assertEqual(reaches(event, chain, {area}), expected, (area, day))

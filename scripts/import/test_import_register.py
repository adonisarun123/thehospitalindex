"""python3 -m unittest scripts/import/test_import_register.py"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from import_register import Rec, e164_in, facility_type, judge, tokens  # noqa: E402


def branch(name, lat=None, lng=None, pin=None, places=()):
    return {"tokens": tokens(name), "lat": lat, "lng": lng, "pin": pin, "places": set(places)}


def rec(name, **kw):
    return Rec(key="k", name=name, state="Delhi", **kw)


class Matching(unittest.TestCase):
    def test_same_name_same_spot(self):
        r = rec("Aakash Healthcare Super Speciality Hospital", lat=28.6, lng=77.05)
        self.assertEqual(judge(r, tokens(r.name), branch("Aakash Healthcare Pvt Ltd", 28.6005, 77.0503))[0], "name+within-300m")

    def test_neighbour_with_another_name_is_not_a_match(self):
        r = rec("Sunrise Hospital", lat=28.6, lng=77.05)
        self.assertIsNone(judge(r, tokens(r.name), branch("City Heart Institute", 28.6002, 77.0501)))

    def test_same_name_far_away_is_not_a_match(self):
        r = rec("Apollo Hospital", lat=28.6, lng=77.05, city="Delhi")
        self.assertIsNone(judge(r, tokens(r.name), branch("Apollo Hospital", 19.07, 72.87, places={"delhi"})))

    def test_name_and_pin(self):
        r = rec("Virat Hospitals", pin="123401")
        self.assertEqual(judge(r, tokens(r.name), branch("Virat Hospital", pin="123401"))[0], "name+pin")

    def test_name_and_town_needs_a_near_exact_name(self):
        r = rec("Shanti Mukand Hospital", city="Delhi")
        self.assertEqual(judge(r, tokens(r.name), branch("Shanti Mukand Hospital", places={"delhi"}))[0], "name+town")
        self.assertIsNone(judge(r, tokens(r.name), branch("Shanti Nursing Home", places={"delhi"})))
        self.assertIsNone(judge(r, tokens(r.name), branch("Shanti Mukand Hospital", places={"agra"})))

    def test_same_name_same_town_but_another_pin_is_not_a_match(self):
        r = rec("Siddhivinayak Hospital", city="Pune", pin="411001")
        self.assertIsNone(judge(r, tokens(r.name), branch("Siddhivinayak Hospital", pin="411045", places={"pune"})))
        self.assertIsNotNone(judge(r, tokens(r.name), branch("Siddhivinayak Hospital", places={"pune"})))


    def test_neighbours_that_share_only_generic_words(self):
        r = rec("Spandan Heart Institute", lat=21.14, lng=79.08)
        self.assertIsNone(judge(r, tokens(r.name), branch("Mandhaniya Cancer Hospital & Research Institute", 21.1402, 79.0801)))
        r = rec("SAM EYE HOSPITAL", lat=26.85, lng=80.95)
        self.assertIsNone(judge(r, tokens(r.name), branch("Sangam Super Specialty Eye Hospital", 26.86, 80.955)))

    def test_typos_initials_and_extra_words_still_match(self):
        r = rec("Gg Medical Institute And Reasearchcentre", lat=27.2, lng=78.0)
        self.assertIsNotNone(judge(r, tokens(r.name), branch("G.G. Medical Institute and Research Centre", 27.2003, 78.0002)))
        r = rec("Narinder Mohan Hospital", lat=28.67, lng=77.42)
        self.assertEqual(judge(r, tokens(r.name), branch("Narinder Mohan Hospital & Heart Centre", 28.675, 77.425))[0], "name+within-2km")


class Fields(unittest.TestCase):
    def test_phone(self):
        self.assertEqual(e164_in("8860046007"), "+918860046007")
        self.assertEqual(e164_in("011-22505050 / 9811111111"), "+911122505050")
        self.assertIsNone(e164_in("12345"))
        self.assertIsNone(e164_in(None))

    def test_facility_type(self):
        self.assertEqual(facility_type("ABC Multispeciality Hospital"), "multispecialty_hospital")
        self.assertEqual(facility_type("Sharp Sight Eye Hospital"), "specialty_hospital")
        self.assertEqual(facility_type("Jeevan Hospital"), "general_hospital")


if __name__ == "__main__":
    unittest.main()

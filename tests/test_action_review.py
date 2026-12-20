import unittest
from Evidence.review.replay import CASES, replay


class ActionReview(unittest.TestCase):
    def test_review_profiles(self):
        self.assertGreaterEqual(len(CASES), 20)
        for slug, profile in CASES.items():
            with self.subTest(system=slug):
                self.assertNotEqual(profile["early"], profile["goal"])
                self.assertEqual(dict(replay(profile)), {
                    "exact": "matched observation",
                    "wrong request": "different request",
                    "other item": "different " + profile["key"],
                    "other context": "different " + profile["scope"],
                    "missing context": "incomplete",
                    "earlier state": "unconfirmed",
                    "unknown state": "unconfirmed",
                })

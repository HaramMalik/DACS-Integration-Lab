import unittest
from Evidence.mcp.replay import PROFILES, cases, review


class MCPReview(unittest.TestCase):
    def test_profiles(self):
        decisions = {
            "match": "one matched exchange", "duplicate": "one matched exchange",
            "missing": "unconfirmed", "session": "different session",
            "scope": "different scope", "args": "different request",
            "type": "different response ID", "protocol": "protocol error",
            "tool": "tool error or unknown", "output": "different output",
            "conflict": "different output",
        }
        self.assertGreaterEqual(len(PROFILES), 20)
        for name, profile in PROFILES.items():
            expected, trials = cases(profile)
            self.assertEqual(trials.keys(), decisions.keys())
            for label, history in trials.items():
                with self.subTest(profile=name, case=label):
                    self.assertEqual(review(expected, history), decisions[label])

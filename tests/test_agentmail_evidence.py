from pathlib import Path
import unittest

from Evidence.agentmail.replay import CASES, review


class AgentMailEvidence(unittest.TestCase):
    def test_recipient_outcomes(self):
        expected = Path(__file__).resolve().parents[1] / "Evidence/agentmail/expected.txt"
        rows = dict(row.split(" | ") for row in expected.read_text(encoding="utf-8").splitlines())
        self.assertEqual(len(rows), 12)
        self.assertEqual(rows.keys(), CASES.keys())
        for label, events in CASES.items():
            with self.subTest(case=label):
                self.assertEqual(review(events), rows[label])

"""Check the decision table independently of the command-line example."""
import unittest
from pathlib import Path
import subprocess
import sys

from Evidence.receipt import compare

ROOT = Path(__file__).resolve().parents[1]
A = ("order-1", "A")
B = ("order-1", "B")


class DecisionTests(unittest.TestCase):
    def test_incomplete_grants_cannot_match(self):
        for bad in (None, (), ("A",), ("", "A"), ("order-1", " "), (1, "A"), "A"):
            with self.subTest(grant=bad):
                self.assertEqual(compare(bad, bad, bad, bad), "outside approval")

    def test_approval_has_priority(self):
        self.assertEqual(compare(A, B, B, B), "outside approval")

    def test_missing_request(self):
        self.assertEqual(compare(A, None, A, A), "outside approval")

    def test_observation_without_report(self):
        self.assertEqual(compare(A, A, None, A), "inconsistent")

    def test_wrong_order_same_destination(self):
        self.assertEqual(compare(A, A, A, ("order-2", "A")), "inconsistent")

    def test_result_requires_observation(self):
        self.assertEqual(compare(A, A, A, None), "reported only")

    def test_documented_output(self):
        actual = subprocess.check_output(
            [sys.executable, str(ROOT / "Evidence/receipt.py")], text=True)
        self.assertEqual(actual, (ROOT / "docs/results.txt").read_text(encoding="utf-8"))

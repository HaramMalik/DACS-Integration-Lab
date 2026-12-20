"""Compare each simulated merchant review with its expected decision."""
import subprocess
import sys
import unittest
from pathlib import Path


class RyeReplay(unittest.TestCase):
    def test_nine_order_histories(self):
        root = Path(__file__).resolve().parents[1] / "Evidence" / "rye"
        run = subprocess.run(
            [sys.executable, "-I", "replay.py"], cwd=root,
            check=True, capture_output=True, text=True, timeout=10,
        )
        expected = (root / "expected.txt").read_text(encoding="utf-8").splitlines()
        actual = run.stdout.splitlines()
        self.assertEqual(len(expected), 10)
        self.assertEqual(len(actual), len(expected))
        for row, result in zip(expected, actual):
            with self.subTest(case=row.split("|")[0]):
                self.assertEqual(row, result)

"""Replay the original synthetic Locus checks in an isolated interpreter."""

import subprocess
import sys
import unittest
from pathlib import Path


class LocusReplay(unittest.TestCase):
    def test_five_synthetic_decisions(self):
        example = Path(__file__).resolve().parents[1] / "Evidence" / "locus"
        run = subprocess.run(
            [sys.executable, "-I", "test_locus.py"],
            cwd=example, check=True, capture_output=True, text=True, timeout=10,
        )
        expected = (example / "expected.txt").read_text(encoding="utf-8")
        self.assertEqual(len(expected.splitlines()), 5)
        self.assertEqual(run.stdout, expected)

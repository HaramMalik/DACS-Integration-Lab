"""Run the signed comparison in the lab's existing unittest CI job."""
import pathlib
import subprocess
import unittest


class ProviderReview(unittest.TestCase):
    def test_signed_export(self):
        root = pathlib.Path(__file__).resolve().parents[1]
        subprocess.run(["node", "Evidence/provider-review/compare.mjs"],
                       cwd=root, check=True)

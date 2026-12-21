import glob
from pathlib import Path
import subprocess
import unittest


class DualObservation(unittest.TestCase):
    def test_signed_capture(self):
        folder = Path(__file__).resolve().parents[1] / "Evidence" / "xdrop"
        node = next(iter(glob.glob("/opt/hostedtoolcache/node/24.*/x64/bin/node")), "node")
        subprocess.run([node, "dual.mjs"], cwd=folder, check=True)

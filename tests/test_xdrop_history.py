import importlib.util
import json
from pathlib import Path
import unittest
from unittest.mock import patch

folder = Path(__file__).resolve().parents[1] / "Evidence" / "xdrop"
spec = importlib.util.spec_from_file_location("history", folder / "history.py")
history = importlib.util.module_from_spec(spec)
spec.loader.exec_module(history)


class HistoricalOwnership(unittest.TestCase):
    def test_batch(self):
        rows = [{"tokenId": "3"}, {"tokenId": "4"}]
        def result(height):
            return "0x" + "".join(map(history.word, [height, 64, 2, 64, 128, 32, 1, 32, 2]))
        with patch.object(history, "rpc", return_value=result(10)):
            self.assertEqual(list(history.owners(rows, 10)), ["0x"+str(i).zfill(40) for i in [1, 2]])
            with self.assertRaises(ValueError):
                list(history.owners(rows, 11))
        with patch.object(history, "rpc", return_value=result(10)[:-64]):
            with self.assertRaises(ValueError):
                list(history.owners(rows, 10))

    def test_capture(self):
        data = json.loads((folder / "history.json").read_text())
        self.assertEqual({r["event"]: r["block"] for r in data}, history.HEIGHTS)
        self.assertEqual([(r["matched"], r["selectedMatched"]) for r in data],
                         [(123, 30), (123, 30), (122, 30)])
        for row in data:
            self.assertTrue(0 <= row["selectedMatched"] <= 30)
            self.assertTrue(0 <= row["matched"] - row["selectedMatched"] <= 93)

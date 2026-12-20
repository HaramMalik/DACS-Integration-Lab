"""Offline review of one billable usage record per successful logical call."""
from collections import Counter, defaultdict
import unittest

FIELDS = ("session", "call", "event_id", "customer", "code", "units")


def valid(row):
    return (isinstance(row, dict) and
            all(isinstance(row.get(k), str) and row[k].strip() for k in FIELDS[:-1])
            and type(row.get("units")) is int and row["units"] > 0)


def review(expected, posted):
    """Trusted expected calls and separately sourced normalized ledger snapshot."""
    if not all(valid(r) for r in expected + posted):
        raise ValueError("incomplete evidence")
    calls = {(r["session"], r["call"]) for r in expected}
    if len(calls) != len(expected) or len({r["event_id"] for r in expected}) != len(expected):
        raise ValueError("ambiguous expected calls")
    index = defaultdict(list)
    for row in posted:
        index[row["event_id"]].append(row)
    verdicts = {}
    for row in expected:
        key = row["event_id"]
        matches = index.pop(key, [])
        if not matches:
            verdicts[key] = "unobserved"
        elif len(matches) > 1:
            verdicts[key] = "multiple-records"
        elif any(row[k] != matches[0][k] for k in FIELDS):
            verdicts[key] = "mismatch"
        else:
            verdicts[key] = "matched"
    verdicts.update({key: "unexpected" for key in index})
    return verdicts


class Review(unittest.TestCase):
    def setUp(self):
        self.a = dict(session="s1", call="1", event_id="evt_1",
                      customer="acme", code="api_call", units=1)
        self.b = dict(self.a, call="2", event_id="evt_2")

    def test_equal_total_swapped_calls(self):
        result = review([self.a, self.b], [dict(self.a, call="2"), dict(self.b, call="1")])
        self.assertEqual(Counter(result.values()), {"mismatch": 2})

    def test_partial_snapshot(self):
        self.assertEqual(review([self.a, self.b], [self.a]),
                         {"evt_1": "matched", "evt_2": "unobserved"})

    def test_ack_only(self):
        self.assertEqual(review([self.a], []), {"evt_1": "unobserved"})

    def test_reordered(self):
        self.assertEqual(review([self.a, self.b], [self.b, self.a]),
                         {"evt_1": "matched", "evt_2": "matched"})

    def test_duplicates(self):
        self.assertEqual(review([self.a], [self.a]*2), {"evt_1": "multiple-records"})

    def test_extra(self):
        self.assertEqual(review([], [self.a]), {"evt_1": "unexpected"})

    def test_binding(self):
        for k, v in [("customer","other"), ("code","other"), ("units",2), ("session","other")]:
            with self.subTest(field=k):
                self.assertEqual(review([self.a], [dict(self.a, **{k:v})]), {"evt_1":"mismatch"})

    def test_ambiguous(self):
        with self.assertRaises(ValueError):
            review([self.a, dict(self.b, event_id="evt_1")], [])

    def test_missing_context(self):
        with self.assertRaises(ValueError):
            review([self.a], [dict(self.a, session="")])


if __name__ == "__main__":
    unittest.main(verbosity=2)

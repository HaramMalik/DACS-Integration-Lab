"""Synthetic consumer checks on independently sourced usage evidence."""
from review import review, valid
import unittest


def retry_trace(expected, attempts):
    """One successful logical action, many attempts to report its usage."""
    if not attempts:
        return "unobserved"
    for row in [expected, *attempts]:
        if not valid(row) or type(row.get("completed_ms")) is not int or row["completed_ms"] <= 0:
            raise ValueError("incomplete action evidence")
    for row in attempts:
        if row["completed_ms"] != expected["completed_ms"]:
            return "completion-time-changed"
        if row["event_id"] != expected["event_id"]:
            return "event-id-changed"
        if review([expected], [row])[expected["event_id"]] != "matched":
            return "context-changed"
    return "consistent-attempts"


class Attribution(unittest.TestCase):
    def setUp(self):
        self.a = dict(session="agent-A", call="1", event_id="a", customer="org",
                      code="search", units=80, completed_ms=1790000000000)
        self.b = dict(self.a, session="agent-B", event_id="b", units=20)

    def test_polar_reused_call_number_different_sessions(self):
        self.assertEqual(review([self.a, self.b], [self.b, self.a]),
                         {"a":"matched", "b":"matched"})

    def test_polar_same_total_swapped_units(self):
        rows = [dict(self.a, units=20), dict(self.b, units=80)]
        self.assertEqual(sum(r["units"] for r in rows), 100)
        self.assertEqual(review([self.a, self.b], rows), {"a":"mismatch", "b":"mismatch"})

    def test_polar_same_total_swapped_sessions(self):
        rows = [dict(self.a, session="agent-B"), dict(self.b, session="agent-A")]
        self.assertEqual(review([self.a, self.b], rows), {"a":"mismatch", "b":"mismatch"})

    def test_flexprice_retry_stable(self):
        self.assertEqual(retry_trace(self.a, [self.a, self.a.copy()]), "consistent-attempts")

    def test_flexprice_changed_time(self):
        self.assertEqual(retry_trace(self.a, [self.a, dict(self.a, completed_ms=1790000001000)]),
                         "completion-time-changed")

    def test_flexprice_changed_event(self):
        self.assertEqual(retry_trace(self.a, [self.a, dict(self.a, event_id="c")]), "event-id-changed")

    def test_flexprice_changed_customer(self):
        self.assertEqual(retry_trace(self.a, [dict(self.a, customer="other")]), "context-changed")

    def test_flexprice_missing_time(self):
        with self.assertRaises(ValueError):
            retry_trace(self.a, [dict(self.a, completed_ms=None)])

    def test_flexprice_no_observation(self):
        self.assertEqual(retry_trace(self.a, []), "unobserved")

"""Synthetic checks on application-side records. No vendor API calls."""
import unittest
from datetime import datetime, timezone

COMMON = ("session", "call", "customer", "event")
PROFILES = {
    "stigg": ("resource", "feature", "units"),
    "m3ter": ("meter", "occurred", "period", "units"),
    "revenium": ("agent", "model", "currency", "cost_micros"),
}


def compare(profile, expected, observation):
    fields = COMMON + PROFILES[profile]
    for row in (expected, observation):
        for key in fields:
            value = row.get(key)
            if key in ("units", "cost_micros"):
                if type(value) is not int or value < 0:
                    return "incomplete"
            elif not isinstance(value, str) or not value.strip():
                return "incomplete"
        if profile == "m3ter":
            try:
                event = datetime.fromisoformat(row["occurred"])
                if event.tzinfo is None:
                    return "incomplete"
                period = event.astimezone(timezone.utc).strftime("%Y-%m")
            except (ValueError, OverflowError):
                return "incomplete"
            if period != row["period"]:
                return "period-conflict"
    return "different" if any(expected[k] != observation[k] for k in fields) else "consistent"


class Cases(unittest.TestCase):
    common = dict(session="s", call="1", customer="org", event="e")
    resource = dict(common, resource="workspace-A", feature="search", units=1)
    backfill = dict(common, meter="calls", occurred="2026-11-30T23:59:59+00:00",
                    period="2026-11", units=1)
    cost = dict(common, agent="A", model="model-1", currency="USD", cost_micros=200)

    def test_stigg_same_retry(self):
        self.assertEqual(compare("stigg", self.resource, self.resource.copy()), "consistent")

    def test_stigg_resource_changed(self):
        self.assertEqual(compare("stigg", self.resource, dict(self.resource, resource="workspace-B")), "different")

    def test_stigg_missing_resource(self):
        self.assertEqual(compare("stigg", self.resource, dict(self.resource, resource=None)), "incomplete")

    def test_stigg_key_changed(self):
        self.assertEqual(compare("stigg", self.resource, dict(self.resource, event="new")), "different")

    def test_m3ter_late_arrival(self):
        row = dict(self.backfill, arrived="2026-12-01T00:00:01+00:00")
        self.assertEqual(compare("m3ter", self.backfill, row), "consistent")

    def test_m3ter_arrival_month_used(self):
        self.assertEqual(compare("m3ter", self.backfill, dict(self.backfill, period="2026-12")), "period-conflict")

    def test_m3ter_offset(self):
        row = dict(self.backfill, occurred="2026-12-01T00:59:59+01:00")
        self.assertEqual(compare("m3ter", row, row.copy()), "consistent")

    def test_m3ter_naive_time(self):
        self.assertEqual(compare("m3ter", self.backfill, dict(self.backfill, occurred="2026-11-30T23:59:59")), "incomplete")

    def test_revenium_equal_total_swapped_agents(self):
        original = [self.cost, dict(self.cost, agent="B", call="2", event="f", cost_micros=800)]
        observed = [dict(original[0], agent="B"), dict(original[1], agent="A")]
        self.assertEqual(sum(r["cost_micros"] for r in original), sum(r["cost_micros"] for r in observed))
        self.assertEqual([compare("revenium", x, y) for x,y in zip(original, observed)], ["different"]*2)

    def test_revenium_match(self):
        self.assertEqual(compare("revenium", self.cost, self.cost.copy()), "consistent")

    def test_revenium_wrong_currency(self):
        self.assertEqual(compare("revenium", self.cost, dict(self.cost, currency="EUR")), "different")

    def test_revenium_missing_agent(self):
        self.assertEqual(compare("revenium", self.cost, dict(self.cost, agent="")), "incomplete")

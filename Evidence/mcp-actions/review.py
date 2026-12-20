"""Synthetic MCP action review. Standard library only. No external calls."""
import json
from pathlib import Path
import unittest

profiles = json.loads(Path(__file__).with_name("profiles.json").read_text())


def review(intent, records, scope):
    fields = ("session", "logical_call", "action", scope, "expected_effect")
    def complete(row, keys):
        return all(isinstance(row.get(k), str) and row[k].strip() for k in keys)

    if not complete(intent, fields) or not records:
        return "incomplete"
    effects = set()
    for row in records:
        if not complete(row, (*fields, "effect_id", "status")):
            return "incomplete"
        if any(row[k] != intent[k] for k in fields):
            return "mismatch"
        if row["status"] != "completed":
            return "unconfirmed"
        effects.add(row["effect_id"])
    return "consistent" if len(effects) == 1 else "multiple-effect-ids"


class Review(unittest.TestCase):
    pass


def check(p, case, want):
    def run(self):
        scope = p["scope"]
        intent = {"session":"s1", "logical_call":"call1", "action":p["action"],
                  scope:scope+"-A", "expected_effect":"fixture-v2"}
        row = dict(intent, effect_id="record-1", status="completed")
        cases = {
            "control":[row],
            "replayed_record":[row, row.copy()],
            "different_effect_ids":[row, dict(row, effect_id="record-2")],
            "wrong_scope":[{**row, scope:scope+"-B"}],
            "missing_scope":[{**row, scope:None}],
            "missing_receipt":[],
            "pending":[dict(row, status="pending")],
            "error":[dict(row, status="error")],
            "different_session":[dict(row, session="s2")],
            "different_call":[dict(row, logical_call="call2")],
            "different_action":[dict(row, action="other")],
            "different_effect":[dict(row, expected_effect="fixture-v1")],
        }
        self.assertEqual(review(intent, cases[case], scope), want)
    return run


for profile in profiles:
    for verdict, labels in {
        "consistent":["control","replayed_record"],
        "multiple-effect-ids":["different_effect_ids"],
        "mismatch":["wrong_scope","different_session","different_call","different_action","different_effect"],
        "incomplete":["missing_scope","missing_receipt"],
        "unconfirmed":["pending","error"]
    }.items():
        for label in labels:
            setattr(Review, "test_"+profile["id"]+"_"+label, check(profile, label, verdict))

if __name__ == "__main__":
    unittest.main(verbosity=2)

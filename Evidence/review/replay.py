"""Compare one normalized observation to an expected action. Offline only."""
import json
from pathlib import Path
import sys

CASES = json.loads(Path(__file__).with_name("profiles.json").read_text(encoding="utf-8"))


def evaluate(profile, expected, observed):
    fields = ("request", profile["key"], profile["scope"])
    if not all(expected.get(k) and observed.get(k) for k in fields):
        return "incomplete"
    for k in fields:
        if expected[k] != observed[k]:
            return "different " + k
    if observed.get("state") == profile["goal"]:
        return "matched observation"
    return "unconfirmed"


def replay(profile):
    key, scope = profile["key"], profile["scope"]
    expected = {"request": "order-A", key: "item-1", scope: "context-A"}
    event = {**expected, "state": profile["goal"]}
    for label, changes in [
        ("exact", {}),
        ("wrong request", {"request": "order-B"}),
        ("other item", {key: "item-2"}),
        ("other context", {scope: "context-B"}),
        ("missing context", {scope: None}),
        ("earlier state", {"state": profile["early"]}),
        ("unknown state", {"state": "unknown"}),
    ]:
        yield label, evaluate(profile, expected, {**event, **changes})


if __name__ == "__main__":
    for slug in sys.argv[1:] or CASES:
        for label, decision in replay(CASES[slug]):
            print(slug, label, decision, sep=" | ")

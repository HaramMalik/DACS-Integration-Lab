"""Local evidence comparison. All input fields are normalized by the application."""
import json
from pathlib import Path
import unittest

PROFILES = json.loads(Path(__file__).with_name("profiles.json").read_text())


def compare(expected, observed, dimension):
    keys = ("session", "request", "tool", "arguments_digest", dimension)
    if any(type(row.get(k)) is not str or not row[k].strip()
           for row in (expected, observed) for k in keys):
        return "incomplete"
    if any(expected[k] != observed[k] for k in keys):
        return "different-context"
    if observed.get("isError") is True:
        return "tool-error"
    if observed.get("isError") is not False:
        return "incomplete"
    for row in (expected, observed):
        if type(row.get("result_digest")) is not str or not row["result_digest"].strip():
            return "incomplete"
    return "consistent" if expected["result_digest"] == observed["result_digest"] else "different-result"


class Evidence(unittest.TestCase):
    pass


def case(profile, change, want):
    def run(self):
        dimension = profile["dimension"]
        source = {"session":"s1", "request":"1", "tool":profile["workflow"],
                  "arguments_digest":"fixture-input", "result_digest":"fixture-output",
                  dimension:dimension+"-A"}
        result = dict(source, isError=False, http_status=200)
        result.update(change)
        self.assertEqual(compare(source, result, dimension), want)
    return run


for profile in PROFILES:
    dim = profile["dimension"]
    for label, change, want in [
        ("same", {}, "consistent"),
        ("scope", {dim:dim+"-B"}, "different-context"),
        ("missing", {dim:None}, "incomplete"),
        ("session", {"session":"s2"}, "different-context"),
        ("request", {"request":"2"}, "different-context"),
        ("arguments", {"arguments_digest":"other"}, "different-context"),
        ("wrong_tool", {"tool":"other"}, "different-context"),
        ("result", {"result_digest":"other"}, "different-result"),
        ("error", {"isError":True}, "tool-error"),
        ("unknown", {"isError":None}, "incomplete"),
    ]:
        setattr(Evidence, "test_"+profile["id"]+"_"+label, case(profile, change, want))

if __name__ == "__main__":
    unittest.main(verbosity=2)

"""Offline MCP exchange comparisons for normalized, trusted lab records."""
from copy import deepcopy
import json
from pathlib import Path
import sys

PROFILES = json.loads(Path(__file__).with_name("profiles.json").read_text())


def review(expected, observations):
    if not observations:
        return "unconfirmed"
    for event in observations:
        for key in ("session", "scope", "request"):
            if event.get(key) != expected[key]:
                return "different " + key
        response = event.get("response")
        if not response:
            return "unconfirmed"
        ident = response.get("id")
        wanted = expected["request"]["id"]
        if type(ident) is not type(wanted) or ident != wanted:
            return "different response ID"
        if "error" in response:
            return "protocol error"
        result = response.get("result")
        if not isinstance(result, dict):
            return "unconfirmed"
        if result.get("isError") is not False:
            return "tool error or unknown"
        if result.get("content") != expected["content"]:
            return "different output"
    return "one matched exchange"


def cases(profile):
    request = {"jsonrpc": "2.0", "id": 7, "method": "tools/call",
               "params": {"name": profile["tool"], "arguments": {"action": "A"}}}
    content = [{"type": "text", "text": "synthetic artifact A"}]
    expected = {"session": "run-A", "scope": {profile["scope"]: "A"},
                "request": request, "content": content}
    event = {"session": "run-A", "scope": {profile["scope"]: "A"},
             "request": deepcopy(request), "response": {"jsonrpc": "2.0", "id": 7,
             "result": {"isError": False, "content": deepcopy(content)}}}
    changed = deepcopy(event)
    changed["request"]["params"]["arguments"]["action"] = "B"
    failed = deepcopy(event)
    failed["response"]["result"]["isError"] = True
    swapped = deepcopy(event)
    swapped["response"]["result"]["content"][0]["text"] = "synthetic artifact B"
    wrong_id = deepcopy(event)
    wrong_id["response"]["id"] = "7"
    other = {**event, "scope": {profile["scope"]: "B"}}
    protocol = {**event, "response": {"jsonrpc": "2.0", "id": 7,
                "error": {"code": -32602, "message": "Invalid params"}}}
    return expected, {
        "match": [event], "duplicate": [event, deepcopy(event)],
        "missing": [{**event, "response": None}],
        "session": [{**event, "session": "run-B"}], "scope": [other],
        "args": [changed], "type": [wrong_id], "protocol": [protocol],
        "tool": [failed], "output": [swapped], "conflict": [event, swapped],
    }


if __name__ == "__main__":
    for key in sys.argv[1:] or PROFILES:
        expected, trials = cases(PROFILES[key])
        for name, history in trials.items():
            print(key, name, review(expected, history), sep=" | ")

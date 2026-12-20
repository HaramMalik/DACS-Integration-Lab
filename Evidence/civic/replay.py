"""Offline Civic review using normalized synthetic inputs."""


def review(observation):
    decision, call, tool, result = observation
    if decision != "allow":
        return "blocked" if result is None else "review conflict"
    if result is None:
        return "no response"
    if (call, tool) != ("call-A", "submit_order"):
        return "unmatched response"
    return "response observed" if result == "ok" else "tool error"


CASES = [
    ("permitted only", ("allow", "call-A", "submit_order", None), "no response"),
    ("matched response", ("allow", "call-A", "submit_order", "ok"), "response observed"),
    ("another call", ("allow", "call-B", "submit_order", "ok"), "unmatched response"),
    ("another tool", ("allow", "call-A", "quote", "ok"), "unmatched response"),
    ("blocked", ("deny", "call-A", "submit_order", None), "blocked"),
    ("unexpected response", ("deny", "call-A", "submit_order", "ok"), "review conflict"),
    ("error", ("allow", "call-A", "submit_order", "error"), "tool error"),
]


if __name__ == "__main__":
    for name, observation, expected in CASES:
        print(name, review(observation), sep=" | ")

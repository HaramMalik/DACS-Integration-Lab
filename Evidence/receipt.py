"""Synthetic receipt comparison. No network calls or external dependencies."""


def compare(approved, requested, reported, observed):
    if (not isinstance(approved, tuple) or len(approved) != 2
            or not all(isinstance(v, str) and v.strip() for v in approved)
            or requested != approved):
        return "outside approval"
    if reported is None:
        return "unresolved" if observed is None else "inconsistent"
    if reported != approved:
        return "inconsistent"
    if observed is None:
        return "reported only"
    return "simulated match" if observed == approved else "inconsistent"


if __name__ == "__main__":
    a = ("order-1", "A")
    b = ("order-1", "B")
    other = ("order-2", "A")
    cases = [
        (a, b, None, None, "outside approval"),
        (a, a, None, None, "unresolved"),
        (a, a, a, None, "reported only"),
        (a, a, b, b, "inconsistent"),
        (a, a, a, b, "inconsistent"),
        (a, a, a, other, "inconsistent"),
        (a, a, a, a, "simulated match"),
    ]
    for number, (*records, expected) in enumerate(cases, 1):
        actual = compare(*records)
        if actual != expected:
            raise AssertionError((number, actual, expected))
        print(number, actual)

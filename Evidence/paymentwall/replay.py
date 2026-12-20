"""Offline Paymentwall review using normalized synthetic inputs."""


def review(events):
    """Expected payment reference A, product P, buyer U."""
    state = "pending"
    for ref, product, buyer, kind in events:
        if (ref, product, buyer) != ("A", "P", "U"):
            return "review mismatch"
        if kind == 0 and state == "pending":
            state = "one credit"
        elif kind == 0 and state == "one credit":
            continue
        elif kind == 2 and state == "one credit":
            state = "reversed"
        else:
            return "review sequence"
    return state


paid = ("A", "P", "U", 0)
reverse = ("A", "P", "U", 2)
CASES = [
    ("retry", [paid, paid], "one credit"),
    ("refund", [paid, reverse], "reversed"),
    ("refund first", [reverse], "review sequence"),
    ("wrong product", [paid, ("A", "Q", "U", 2)], "review mismatch"),
    ("different buyer", [("A", "P", "V", 0)], "review mismatch"),
    ("late replay", [paid, reverse, paid], "review sequence"),
]


if __name__ == "__main__":
    for name, observation, expected in CASES:
        print(name, review(observation), sep=" | ")

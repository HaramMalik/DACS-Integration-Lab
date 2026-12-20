"""Offline Saleor review using normalized synthetic inputs."""


def review(lines):
    seen = {}
    for line_id, order_line, quantity in lines:
        if not line_id or order_line != "A" or type(quantity) is not int or quantity < 1:
            return "review line"
        if line_id in seen and seen[line_id] != quantity:
            return "conflicting quantity"
        seen[line_id] = quantity
    count = sum(seen.values())
    return "excess" if count > 2 else "complete" if count == 2 else "partial"


one = ("F1", "A", 1)
CASES = [
    ("one unit", [one], "partial"),
    ("replayed line", [one, one], "partial"),
    ("two lines", [one, ("F2", "A", 1)], "complete"),
    ("different order line", [one, ("F2", "B", 1)], "review line"),
    ("changed quantity", [one, ("F1", "A", 2)], "conflicting quantity"),
    ("too many", [one, ("F2", "A", 2)], "excess"),
]


if __name__ == "__main__":
    for name, observation, expected in CASES:
        print(name, review(observation), sep=" | ")

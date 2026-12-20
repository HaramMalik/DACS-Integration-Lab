"""Offline ShipHero review using normalized synthetic inputs."""


def review(records):
    expected = {"parcel-A", "parcel-B"}
    shipped = set()
    for order, parcel, status in records:
        if order != "order-1" or parcel not in expected:
            return "review assignment"
        if status == "shipped":
            shipped.add(parcel)
        elif status != "pending" or parcel in shipped:
            return "review status"
    return "all shipped" if shipped == expected else "still open"


a = ("order-1", "parcel-A", "shipped")
b = ("order-1", "parcel-B", "shipped")
CASES = [
    ("repeat parcel", [a, a], "still open"),
    ("pending second", [a, ("order-1", "parcel-B", "pending")], "still open"),
    ("both shipped", [b, a], "all shipped"),
    ("wrong order", [a, ("order-2", "parcel-B", "shipped")], "review assignment"),
    ("unplanned parcel", [a, ("order-1", "parcel-C", "shipped")], "review assignment"),
    ("status regression", [a, ("order-1", "parcel-A", "pending")], "review status"),
]


if __name__ == "__main__":
    for name, observation, expected in CASES:
        print(name, review(observation), sep=" | ")

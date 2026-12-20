"""Offline review of synthetic records. Inputs are normalized, not wire payloads."""

def review(intent, events):
    """Keep the payment, order and shipment decisions independent."""
    payment = order = shipment = "unknown"
    issues = set()
    seen = set()
    for event in events:
        ref, kind, value = event
        if ref != intent:
            issues.add("other intent")
            continue
        if event in seen:
            issues.add("repeated record")
            continue
        seen.add(event)
        if kind == "payment":
            payment = "reported"
        elif kind in ("checkout_intent.completed", "checkout_intent.order_failed"):
            new = "confirmed" if kind.endswith(".completed") else "failed"
            order = new if order in ("unknown", new) else "conflict"
        elif kind == "shipment.updated":
            shipment = "update only"
        else:
            issues.add("unknown event")
    if order == "conflict":
        issues.add("review order history")
    return payment, order, shipment, ", ".join(sorted(issues)) or "-"


P = ("A", "payment", "25 USDC")
C = ("A", "checkout_intent.completed", "order-a")
F = ("A", "checkout_intent.order_failed", "failure-a")
S = ("A", "shipment.updated", "tracking-a")
CASES = {
    "payment only": [P],
    "confirmed": [P, C],
    "failed": [P, F],
    "tracking": [P, C, S],
    "same price, other order": [P, ("B", "payment", "25 USDC"),
                                ("B", "checkout_intent.completed", "order-b")],
    "duplicate confirmation": [P, C, C],
    "conflicting states": [P, F, C],
    "reverse arrival": [C, F, P],
    "other shipment": [P, C, ("B", "shipment.updated", "tracking-b")],
}

if __name__ == "__main__":
    print("case | payment | order | shipment | review")
    for name, events in CASES.items():
        print(" | ".join((name, *review("A", events))))

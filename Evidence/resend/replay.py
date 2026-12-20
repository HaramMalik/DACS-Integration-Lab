"""Offline review of an attempted retry. No mail is sent."""
from typing import NamedTuple
from math import isfinite


class Attempt(NamedTuple):
    order: str
    key: str
    payload: str


FIRST = Attempt("order-A", "confirmation/order-A", "payload-A")


def review(original, retry, elapsed_seconds, accepted_id=None):
    if not all(original) or not all(retry):
        return "hold: incomplete record"
    if original.order != retry.order:
        return "hold: different order"
    if original.key != retry.key:
        return "hold: changed key"
    if original.payload != retry.payload:
        return "hold: changed payload"
    if accepted_id:
        return "reuse: prior acceptance"
    if not isfinite(elapsed_seconds) or elapsed_seconds < 0:
        return "hold: invalid time"
    if elapsed_seconds >= 86400:
        return "hold: reconcile before retry"
    return "eligible: same-key retry"


CASES = [
    (FIRST, 60, None, "eligible: same-key retry"),
    (FIRST, 86399, None, "eligible: same-key retry"),
    (FIRST, 86400, None, "hold: reconcile before retry"),
    (FIRST, 90000, None, "hold: reconcile before retry"),
    (FIRST, 90000, "email-A", "reuse: prior acceptance"),
    (FIRST._replace(order="order-B"), 5, "email-A", "hold: different order"),
    (FIRST._replace(key="new"), 5, None, "hold: changed key"),
    (FIRST._replace(payload="payload-B"), 5, None, "hold: changed payload"),
    (FIRST._replace(order=""), 5, None, "hold: incomplete record"),
    (FIRST, -1, None, "hold: invalid time"),
    (FIRST, float("nan"), None, "hold: invalid time"),
]


if __name__ == "__main__":
    for attempt, elapsed, receipt, expected in CASES:
        print(attempt, elapsed, receipt, review(FIRST, attempt, elapsed, receipt))

"""Synthetic webhook history. Event authentication is outside this fixture."""

BLOCKS = {"message.sent": "send", "message.delivered": "delivery",
          "message.bounced": "bounce"}
TARGET = ("inbox-a", "thread-a", "msg-a", "buyer@example.org")


def review(events, target=TARGET):
    states, seen = set(), {}
    for event in events:
        kind = event["event_type"]
        block = event[BLOCKS[kind]]
        if tuple(block[key] for key in ("inbox_id", "thread_id", "message_id")) != target[:3]:
            continue
        key = event["event_id"]
        if key in seen and event != seen[key]:
            return "event ID conflict"
        seen[key] = event
        recipients = block["recipients"]
        if kind == "message.bounced":
            recipients = [entry["address"] for entry in recipients]
        if target[3] in recipients:
            states.add(kind)
    if {"message.delivered", "message.bounced"} <= states:
        return "conflicting outcomes"
    if "message.bounced" in states:
        return "bounce reported"
    if "message.delivered" in states:
        return "recipient server accepted"
    return "sent only" if states else "no matching record"


def fixture(kind, event_id, recipient=TARGET[3], **changes):
    entry = {"address": recipient, "status": "bounced"} if kind == "message.bounced" else recipient
    body = dict(zip(("inbox_id", "thread_id", "message_id"), TARGET[:3]))
    body.update(recipients=[entry], **changes)
    return {"event_type": kind, "event_id": event_id, BLOCKS[kind]: body}


sent = fixture("message.sent", "s")
delivery = fixture("message.delivered", "d")
bounce = fixture("message.bounced", "b")
other = fixture("message.delivered", "x", "other@example.org")
CASES = {
    "dispatch": [sent],
    "recipient acceptance": [sent, delivery],
    "different recipient": [sent, other],
    "another message in thread": [sent, fixture("message.delivered", "x", message_id="msg-b")],
    "another inbox": [fixture("message.delivered", "x", inbox_id="inbox-b")],
    "another thread": [fixture("message.delivered", "x", thread_id="thread-b")],
    "repeated delivery": [delivery, delivery],
    "bounce": [sent, bounce],
    "conflicting feedback": [delivery, bounce],
    "reverse arrival": [bounce, delivery],
    "reused ID": [delivery, fixture("message.bounced", "d")],
    "split recipients": [delivery, fixture("message.bounced", "b", "other@example.org")],
}

if __name__ == "__main__":
    for label, events in CASES.items():
        print(label, review(events), sep=" | ")

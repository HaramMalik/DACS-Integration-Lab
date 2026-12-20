"""Offline Didit review using normalized synthetic inputs."""


def review(record):
    user, workflow, session, decision = record
    if not all((user, workflow, session)):
        return "incomplete"
    if (user, workflow) != ("user-A", "workflow-A"):
        return "different context"
    if session != "session-2":
        return "different session"
    return "matched approval" if decision == "approved" else "no matching approval"


CASES = [
    ("current", ("user-A", "workflow-A", "session-2", "approved"), "matched approval"),
    ("earlier session", ("user-A", "workflow-A", "session-1", "approved"), "different session"),
    ("other workflow", ("user-A", "workflow-B", "session-2", "approved"), "different context"),
    ("other account", ("user-B", "workflow-A", "session-2", "approved"), "different context"),
    ("missing account", (None, "workflow-A", "session-2", "approved"), "incomplete"),
    ("pending decision", ("user-A", "workflow-A", "session-2", "pending"), "no matching approval"),
]


if __name__ == "__main__":
    for name, observation, expected in CASES:
        print(name, review(observation), sep=" | ")

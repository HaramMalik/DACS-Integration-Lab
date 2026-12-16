# Evidence model

The lab explores a question relevant to DACS-5 verification. Can a downstream reviewer distinguish a service report from an independent observation? The tuples here are local teaching data, not a proposed wire format.

```mermaid
flowchart LR
    A[Approval] --> C{Request matches?}
    B[Requested action] --> C
    C -->|No| D[Outside approval]
    C -->|Yes| E[Compare records]
    F[Service report] --> E
    G[Separate observation] --> E
    E --> H[Review outcome]
```

Each tuple contains an order identifier and destination identifier. A missing record is represented by Python's None. IDs are compared exactly. The same destination on a different order cannot establish a match.

1. Reject a missing or malformed approval or a request outside its scope.
2. If the service report is missing, return unresolved when both records are absent. A separate observation without its corresponding report is inconsistent under this local policy.
3. Flag a report that differs from the approval. A matching report alone remains reported only.
4. Compare the observation with the approved pair. Agreement produces a simulated match.

## Trust assumptions

An independent observation must come from a separate trusted source. This exercise supplies all inputs locally, so it demonstrates comparison only. A reviewer cannot infer authenticity, actual delivery, payment settlement or DACS conformance from these results.

A real pilot would need authenticated records, a stable operation identifier, a defined time window, explicit retry handling and a review of what data may leave the source system.

# From authorization to a reviewable outcome

[Overview](../README.md) · [Evidence](../Portfolio/EVIDENCE.md)

1. Identify who can approve the action and verify their role.
2. Check the source, freshness and applicability of each condition.
3. Bind the agreement to the request, counterparty, destination and amount.
4. Compare a separately obtained observation with those terms. Payment requires evidence from the relevant rail and an agreed finality rule.
5. Report whether the records match, conflict or leave the action unresolved.

## Example decision

A customer approves order A for 2500 cents. A provider record shows order B for 2500 cents. Even when the amount matches, order A stays open. A matching but pending payment also stays open.

## Production readiness

A live implementation needs authorized identities, reliable record retrieval, independently sourced observations, confidential coordination and settlement finality. Agree on retention, incident handling, retry behavior and reviewer access before deployment. Keep sensitive terms off public ledgers. Even commitments can reveal patterns, so review metadata before anchoring.

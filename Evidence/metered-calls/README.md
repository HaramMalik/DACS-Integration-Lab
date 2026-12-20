# Reconciling metered agent calls

Run `python3 Evidence/metered-calls/review.py` from the repository root. Nine offline tests use synthetic records. No API calls or merchant data.

## Autumn

[Batch and asynchronous tracking](https://useautumn.com/changelog) can acknowledge a request before background processing finishes. In test_partial_snapshot two calls were expected and only one appeared in the supplied ledger snapshot. The second stays unobserved. An acknowledgement alone cannot establish a deduction. Repeat with a later snapshot before escalation.

## Meteroid

The [usage quickstart](https://docs.meteroid.com/introduction/quickstart) uses event_id, customer and code. In test_equal_total_swapped_calls the number of calls and total units agree while two event references point to each other's calls. Both are flagged. Reordering the same correct records passes.

## Scope

This is an independent application-level comparison inspired by [DACS](https://github.com/DACS-Agent-commerce/DACS-Standard) session evidence. For each billable logical call, keep the session and call identifiers alongside the expected event ID, customer, metric and positive integer units. Compare with independently obtained posted usage enriched with separately recorded source-call references. Session, call, units and the common row format are lab conventions. A join copied from the expected mapping cannot independently establish attribution. Missing context stops review.

Assumes one event per logical call in one tenant and review window. Multiple records warrant investigation and do not prove multiple charges. No live adapters, signature verification, settlement, pricing calculation, or conformance claims. A pilot could compare time to isolate a deliberately misplaced reference in a redacted test export with the team's existing review process.

# Checking agent usage records against a session

Run `python3 -m unittest -v review test_attribution test_context` from Evidence/metered-calls with Python 3.11+. The suite includes 18 earlier checks and 12 additional synthetic checks, four for each scenario below.

The lab models a possible input to [DACS session review](https://github.com/DACS-Agent-commerce/DACS-Standard). A reviewer pairs an independently recorded expected action with a separate observation. Both use lab fields for session, call, customer and event. Consistency means the selected values agree. The comparison assumes correct pairing, trusted records and normalized fields. It does not authenticate either source, implement a DACS bundle, test a vendor endpoint or establish billing errors.

## Stigg

[Stigg's Node SDK](https://docs.stigg.io/api-and-sdks/integration/backend/nodejs) supports resource attribution and retry keys. In this resource-scoped lab case, event represents the idempotency key. Identical attempts agree. Switching workspaces with the same key or changing the key produces a difference. A missing resource is incomplete under this local policy. The SDK permits other usage patterns.

## m3ter

[m3ter's ingestion guide](https://www.m3ter.com/blog/data-ingestion-engineer-guide) explains event time and backfills. A November event arriving in December retains November in our illustrative UTC calendar-month policy. Using December gives a period conflict. Tests also cover a UTC offset and missing timezone. Normalize timestamps to a common representation before comparing pairs because field comparison is exact. Real contract periods may differ.

## Revenium

[Revenium's MCP server](https://www.revenium.ai/revenium-mcp-server) supports cost breakdowns by agent. The lab compares underlying call records, assuming a separate application trace is available. Swapping agent labels preserves the combined 1,000 micro-USD but flags both rows. Other tests cover matching records, currency mismatch and missing agent identity. A summary alone cannot supply this evidence.

For an evaluation, use a redacted test trace with a known discrepancy and compare identification accuracy and review time with the existing process. No vendor deployment or endorsement is implied.

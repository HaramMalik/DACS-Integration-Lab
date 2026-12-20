# Reviewing tool usage across sessions and retries

Run from Evidence/metered-calls with Python 3.11+.

    python3 -m unittest -v review test_attribution

Nine new offline tests complement the nine shared [usage checks](README.md). The lab illustrates how a DACS session reference could assist a second reviewer. All data is synthetic. No live requests, independent authentication, native API adapters, payment checks or DACS conformance tests.

## Polar

[Polar's MCP billing guide](https://polar.sh/perspectives/how-to-bill-for-mcp-tool-calls-a-buyer-s-guide) discusses differing costs across calls. Its [usage documentation](https://polar.sh/docs/concepts/usage) describes events and customer-level meters.

Two sessions reuse call number 1 for the same customer and tool. Their expected usage is 80 and 20 units. Reordering correct records passes. Swapping units preserves the 100-unit total but flags both records. Swapping the session identifiers also flags both. The test assumes the application preserved independent session and event references on each side. A meter total alone cannot reconstruct this mapping.

## Flexprice

The [task pricing cookbook](https://docs.flexprice.io/cookbooks/pricing-teardowns/zapier-pricing) describes reusing an event ID and original completion time when reporting a completed task again.

Compare a successful action with its outbound usage attempts. A repeated identical attempt is consistent. Changing just the original completion time, event ID or customer produces a separate discrepancy. An absent trace stays unobserved and missing time raises a validation error. This checks application reporting before ingestion. It cannot establish whether a duplicate was accepted or billed.

## Pilot

Use one redacted test trace with known ground truth. Compare review time and correct identifications with and without the session reference. Keep the expected mapping independent of observed usage. The lab uses normalized names, integer units and epoch milliseconds. Each call has one expected usage record within a single review window.

# Tango · line item evidence

**If one reward in a bulk order fails to arrive, can an agent isolate that line item before considering a resend?**

[Product reference](https://developers.tangocard.com/docs/manage-line-items) · [Independent review logic](../review/replay.py) · [Synthetic inputs](../review/profiles.json)

A reviewer expects a specific line item and reward recipient for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

```mermaid
flowchart LR
 A[Reward order] --> B[Line item A]
 A --> C[Line item B]
 B --> D[Delivery reported]
 C --> E[Unconfirmed]
```

| Synthetic observation | Review result |
| --- | --- |
| Same request, line item and reward recipient, state **delivery reported** | Matched observation |
| Same references, state **issued** | Unconfirmed |
| Different request | Different request |
| Different line item | Different line item |
| Different reward recipient | Different reward recipient |
| Missing reward recipient | Incomplete |
| Unknown state | Unconfirmed |

## Reproduce from the repository root

```sh
python3 Evidence/review/replay.py tango
python3 -m unittest discover -s tests -p test_action_review.py -v
```

The offline comparison assumes a trusted mapping and a single normalized observation. It cannot establish authenticity, event ordering, delivery to a person or financial finality. No live provider calls, Demos transactions, product defect or partnership claims.

**Pilot question** · Can two reviewers independently reach the same decision on one redacted history and a swapped reference? Measure the review time for each. [Separate signed DACS lifecycle](../lifecycle.mjs) · [Verification limits](../../docs/standard.md)

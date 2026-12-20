<a href="https://github.com/finix-payments"><img align="right" src="https://avatars.githubusercontent.com/u/16740039?v=4" width="68" alt="Finix on GitHub"></a>

# Finix · transfer evidence

**If two transfers update out of order, can an agent close only the merchant order tied to the successful transfer?**

[Product reference](https://docs.finix.com/additional-resources/developers/webhooks/webhook-events) · [Independent review logic](../review/replay.py) · [Synthetic inputs](../review/profiles.json)

A reviewer expects a specific transfer and merchant order for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

| Synthetic observation | Review result |
| --- | --- |
| Same request, transfer and merchant order, state **succeeded** | Matched observation |
| Same references, state **pending** | Unconfirmed |
| Different request | Different request |
| Different transfer | Different transfer |
| Different merchant order | Different merchant order |
| Missing merchant order | Incomplete |
| Unknown state | Unconfirmed |

## Reproduce from the repository root

```sh
python3 Evidence/review/replay.py finix
python3 -m unittest discover -s tests -p test_action_review.py -v
```

The offline comparison assumes a trusted mapping and a single normalized observation. It cannot establish authenticity, event ordering, delivery to a person or financial finality. No live provider calls, Demos transactions, product defect or partnership claims.

**Pilot question** · Can two reviewers independently reach the same decision on one redacted history and a swapped reference? Measure the review time for each. [Separate signed DACS lifecycle](../lifecycle.mjs) · [Verification limits](../../docs/standard.md)

<sub>Profile image from [Finix on GitHub](https://github.com/finix-payments). No endorsement implied.</sub>

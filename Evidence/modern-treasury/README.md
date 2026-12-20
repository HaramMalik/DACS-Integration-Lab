<a href="https://github.com/Modern-Treasury"><img align="right" src="https://avatars.githubusercontent.com/u/39248252?v=4" width="68" alt="Modern Treasury on GitHub"></a>

# Modern Treasury · payment order evidence

**Can a finance agent demonstrate which payout instruction corresponds to a completed payment order when two amounts match?**

[Product reference](https://docs.moderntreasury.com/platform/reference/payment-order-object) · [Independent review logic](../review/replay.py) · [Synthetic inputs](../review/profiles.json)

A reviewer expects a specific payment order and payout instruction for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

| Synthetic observation | Review result |
| --- | --- |
| Same request, payment order and payout instruction, state **completed** | Matched observation |
| Same references, state **processing** | Unconfirmed |
| Different request | Different request |
| Different payment order | Different payment order |
| Different payout instruction | Different payout instruction |
| Missing payout instruction | Incomplete |
| Unknown state | Unconfirmed |

## Reproduce from the repository root

```sh
python3 Evidence/review/replay.py modern-treasury
python3 -m unittest discover -s tests -p test_action_review.py -v
```

The offline comparison assumes a trusted mapping and a single normalized observation. It cannot establish authenticity, event ordering, delivery to a person or financial finality. No live provider calls, Demos transactions, product defect or partnership claims.

**Pilot question** · Can two reviewers independently reach the same decision on one redacted history and a swapped reference? Measure the review time for each. [Separate signed DACS lifecycle](../lifecycle.mjs) · [Verification limits](../../docs/standard.md)

<sub>Profile image from [Modern Treasury on GitHub](https://github.com/Modern-Treasury). No endorsement implied.</sub>

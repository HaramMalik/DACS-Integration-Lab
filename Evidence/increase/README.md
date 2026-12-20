<a href="https://github.com/Increase"><img align="right" src="https://avatars.githubusercontent.com/u/106408779?v=4" width="68" alt="Increase on GitHub"></a>

# Increase · ACH transfer evidence

**If two transfers have the same amount, how does an agent trace a return to the correct payment instruction?**

[Product reference](https://increase.com/documentation/api/ach-transfers) · [Independent review logic](../review/replay.py) · [Synthetic inputs](../review/profiles.json)

A reviewer expects a specific ACH transfer and payment instruction for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

| Synthetic observation | Review result |
| --- | --- |
| Same request, ACH transfer and payment instruction, state **return reported** | Matched observation |
| Same references, state **submitted** | Unconfirmed |
| Different request | Different request |
| Different ACH transfer | Different ACH transfer |
| Different payment instruction | Different payment instruction |
| Missing payment instruction | Incomplete |
| Unknown state | Unconfirmed |

## Reproduce from the repository root

```sh
python3 Evidence/review/replay.py increase
python3 -m unittest discover -s tests -p test_action_review.py -v
```

The offline comparison assumes a trusted mapping and a single normalized observation. It cannot establish authenticity, event ordering, delivery to a person or financial finality. No live provider calls, Demos transactions, product defect or partnership claims.

**Pilot question** · Can two reviewers independently reach the same decision on one redacted history and a swapped reference? Measure the review time for each. [Separate signed DACS lifecycle](../lifecycle.mjs) · [Verification limits](../../docs/standard.md)

<sub>Profile image from [Increase on GitHub](https://github.com/Increase). No endorsement implied.</sub>

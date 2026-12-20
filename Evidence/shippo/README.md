<a href="https://github.com/goshippo"><img align="right" src="https://avatars.githubusercontent.com/u/7683313?v=4" width="68" alt="Shippo on GitHub"></a>

# Shippo · tracking number evidence

**When an order has two shipments, can a reviewer tie a delivery update to the correct carrier and tracking number?**

[Product reference](https://support.goshippo.com/hc/en-us/articles/6822822524827-Managing-your-Shipments-in-Shippo) · [Independent review logic](../review/replay.py) · [Synthetic inputs](../review/profiles.json)

A reviewer expects a specific tracking number and carrier for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

| Synthetic observation | Review result |
| --- | --- |
| Same request, tracking number and carrier, state **delivery reported** | Matched observation |
| Same references, state **in transit** | Unconfirmed |
| Different request | Different request |
| Different tracking number | Different tracking number |
| Different carrier | Different carrier |
| Missing carrier | Incomplete |
| Unknown state | Unconfirmed |

## Reproduce from the repository root

```sh
python3 Evidence/review/replay.py shippo
python3 -m unittest discover -s tests -p test_action_review.py -v
```

The offline comparison assumes a trusted mapping and a single normalized observation. It cannot establish authenticity, event ordering, delivery to a person or financial finality. No live provider calls, Demos transactions, product defect or partnership claims.

**Pilot question** · Can two reviewers independently reach the same decision on one redacted history and a swapped reference? Measure the review time for each. [Separate signed DACS lifecycle](../lifecycle.mjs) · [Verification limits](../../docs/standard.md)

<sub>Profile image from [Shippo on GitHub](https://github.com/goshippo). No endorsement implied.</sub>

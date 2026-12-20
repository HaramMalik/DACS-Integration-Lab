<a href="https://github.com/EasyPost"><img align="right" src="https://avatars.githubusercontent.com/u/2636464?v=4" width="68" alt="EasyPost on GitHub"></a>

# EasyPost · tracker evidence

**If one order ships in two parcels, can an agent keep the second parcel open when only the first tracker reports delivery?**

[Product reference](https://docs.easypost.com/docs/trackers) · [Independent review logic](../review/replay.py) · [Synthetic inputs](../review/profiles.json)

A reviewer expects a specific tracker and shipment for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

| Synthetic observation | Review result |
| --- | --- |
| Same request, tracker and shipment, state **delivery reported** | Matched observation |
| Same references, state **in transit** | Unconfirmed |
| Different request | Different request |
| Different tracker | Different tracker |
| Different shipment | Different shipment |
| Missing shipment | Incomplete |
| Unknown state | Unconfirmed |

## Reproduce from the repository root

```sh
python3 Evidence/review/replay.py easypost
python3 -m unittest discover -s tests -p test_action_review.py -v
```

The offline comparison assumes a trusted mapping and a single normalized observation. It cannot establish authenticity, event ordering, delivery to a person or financial finality. No live provider calls, Demos transactions, product defect or partnership claims.

**Pilot question** · Can two reviewers independently reach the same decision on one redacted history and a swapped reference? Measure the review time for each. [Separate signed DACS lifecycle](../lifecycle.mjs) · [Verification limits](../../docs/standard.md)

<sub>Profile image from [EasyPost on GitHub](https://github.com/EasyPost). No endorsement implied.</sub>

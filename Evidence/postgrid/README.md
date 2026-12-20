<a href="https://github.com/postgrid"><img align="right" src="https://avatars.githubusercontent.com/u/72581927?v=4" width="68" alt="PostGrid on GitHub"></a>

# PostGrid · tracking number evidence

**When two certified letters go to one address, can a reviewer trace a carrier update to the correct mail order?**

[Product reference](https://guides.postgrid.com/print-and-mail/api/tracking-your-orders-using-the-api/carrier-tracking-2/) · [Independent review logic](../review/replay.py) · [Synthetic inputs](../review/profiles.json)

A reviewer expects a specific tracking number and mail order for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

| Synthetic observation | Review result |
| --- | --- |
| Same request, tracking number and mail order, state **delivery reported** | Matched observation |
| Same references, state **assigned** | Unconfirmed |
| Different request | Different request |
| Different tracking number | Different tracking number |
| Different mail order | Different mail order |
| Missing mail order | Incomplete |
| Unknown state | Unconfirmed |

## Reproduce from the repository root

```sh
python3 Evidence/review/replay.py postgrid
python3 -m unittest discover -s tests -p test_action_review.py -v
```

The offline comparison assumes a trusted mapping and a single normalized observation. It cannot establish authenticity, event ordering, delivery to a person or financial finality. No live provider calls, Demos transactions, product defect or partnership claims.

**Pilot question** · Can two reviewers independently reach the same decision on one redacted history and a swapped reference? Measure the review time for each. [Separate signed DACS lifecycle](../lifecycle.mjs) · [Verification limits](../../docs/standard.md)

<sub>Profile image from [PostGrid on GitHub](https://github.com/postgrid). No endorsement implied.</sub>

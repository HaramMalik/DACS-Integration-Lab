<a href="https://github.com/lithic-com"><img align="right" src="https://avatars.githubusercontent.com/u/98122319?v=4" width="68" alt="Lithic on GitHub"></a>

# Lithic · clearing event evidence

**When one authorization has multiple clearing events, can an agent attach the right event to each part of the purchase?**

[Product reference](https://docs.lithic.com/reference/postsimulateclearing) · [Independent review logic](../review/replay.py) · [Synthetic inputs](../review/profiles.json)

A reviewer expects a specific clearing event and authorization for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

| Synthetic observation | Review result |
| --- | --- |
| Same request, clearing event and authorization, state **cleared** | Matched observation |
| Same references, state **authorized** | Unconfirmed |
| Different request | Different request |
| Different clearing event | Different clearing event |
| Different authorization | Different authorization |
| Missing authorization | Incomplete |
| Unknown state | Unconfirmed |

## Reproduce from the repository root

```sh
python3 Evidence/review/replay.py lithic
python3 -m unittest discover -s tests -p test_action_review.py -v
```

The offline comparison assumes a trusted mapping and a single normalized observation. It cannot establish authenticity, event ordering, delivery to a person or financial finality. No live provider calls, Demos transactions, product defect or partnership claims.

**Pilot question** · Can two reviewers independently reach the same decision on one redacted history and a swapped reference? Measure the review time for each. [Separate signed DACS lifecycle](../lifecycle.mjs) · [Verification limits](../../docs/standard.md)

<sub>Profile image from [Lithic on GitHub](https://github.com/lithic-com). No endorsement implied.</sub>

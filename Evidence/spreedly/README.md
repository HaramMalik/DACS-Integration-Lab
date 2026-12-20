<a href="https://github.com/spreedly"><img align="right" src="https://avatars.githubusercontent.com/u/178292?v=4" width="68" alt="Spreedly on GitHub"></a>

# Spreedly · capture evidence

**When two purchases have the same amount, can a reviewer show which authorization led to a successful capture?**

[Product reference](https://developer.spreedly.com/reference/authorize-1) · [Independent review logic](../review/replay.py) · [Synthetic inputs](../review/profiles.json)

A reviewer expects a specific capture and authorization for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

| Synthetic observation | Review result |
| --- | --- |
| Same request, capture and authorization, state **capture succeeded** | Matched observation |
| Same references, state **authorized** | Unconfirmed |
| Different request | Different request |
| Different capture | Different capture |
| Different authorization | Different authorization |
| Missing authorization | Incomplete |
| Unknown state | Unconfirmed |

## Reproduce from the repository root

```sh
python3 Evidence/review/replay.py spreedly
python3 -m unittest discover -s tests -p test_action_review.py -v
```

The offline comparison assumes a trusted mapping and a single normalized observation. It cannot establish authenticity, event ordering, delivery to a person or financial finality. No live provider calls, Demos transactions, product defect or partnership claims.

**Pilot question** · Can two reviewers independently reach the same decision on one redacted history and a swapped reference? Measure the review time for each. [Separate signed DACS lifecycle](../lifecycle.mjs) · [Verification limits](../../docs/standard.md)

<sub>Profile image from [Spreedly on GitHub](https://github.com/spreedly). No endorsement implied.</sub>

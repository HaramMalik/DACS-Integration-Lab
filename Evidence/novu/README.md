<a href="https://github.com/novuhq"><img align="right" src="https://avatars.githubusercontent.com/u/77433905?v=4" width="68" alt="Novu on GitHub"></a>

# Novu · notification transaction evidence

**When one workflow fans out to two subscribers, can a support agent show which subscriber has delivery evidence?**

[Product reference](https://docs.novu.co/platform/concepts/notification-event) · [Independent review logic](../review/replay.py) · [Synthetic inputs](../review/profiles.json)

A reviewer expects a specific notification transaction and subscriber for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

| Synthetic observation | Review result |
| --- | --- |
| Same request, notification transaction and subscriber, state **delivery reported** | Matched observation |
| Same references, state **triggered** | Unconfirmed |
| Different request | Different request |
| Different notification transaction | Different notification transaction |
| Different subscriber | Different subscriber |
| Missing subscriber | Incomplete |
| Unknown state | Unconfirmed |

## Reproduce from the repository root

```sh
python3 Evidence/review/replay.py novu
python3 -m unittest discover -s tests -p test_action_review.py -v
```

The offline comparison assumes a trusted mapping and a single normalized observation. It cannot establish authenticity, event ordering, delivery to a person or financial finality. No live provider calls, Demos transactions, product defect or partnership claims.

**Pilot question** · Can two reviewers independently reach the same decision on one redacted history and a swapped reference? Measure the review time for each. [Separate signed DACS lifecycle](../lifecycle.mjs) · [Verification limits](../../docs/standard.md)

<sub>Profile image from [Novu on GitHub](https://github.com/novuhq). No endorsement implied.</sub>

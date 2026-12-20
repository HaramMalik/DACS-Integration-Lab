<a href="https://github.com/Giftbit"><img align="right" src="https://avatars.githubusercontent.com/u/16840735?v=4" width="68" alt="Giftbit on GitHub"></a>

# Giftbit · reward evidence

**Could an agent distinguish creating a reward from getting delivery evidence for the intended recipient?**

[Product reference](https://www.giftbit.com/developers/quick-start-guide) · [Independent review logic](../review/replay.py) · [Synthetic inputs](../review/profiles.json)

A reviewer expects a specific reward and intended recipient for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

| Synthetic observation | Review result |
| --- | --- |
| Same request, reward and intended recipient, state **delivery reported** | Matched observation |
| Same references, state **created** | Unconfirmed |
| Different request | Different request |
| Different reward | Different reward |
| Different intended recipient | Different intended recipient |
| Missing intended recipient | Incomplete |
| Unknown state | Unconfirmed |

## Reproduce from the repository root

```sh
python3 Evidence/review/replay.py giftbit
python3 -m unittest discover -s tests -p test_action_review.py -v
```

The offline comparison assumes a trusted mapping and a single normalized observation. It cannot establish authenticity, event ordering, delivery to a person or financial finality. No live provider calls, Demos transactions, product defect or partnership claims.

**Pilot question** · Can two reviewers independently reach the same decision on one redacted history and a swapped reference? Measure the review time for each. [Separate signed DACS lifecycle](../lifecycle.mjs) · [Verification limits](../../docs/standard.md)

<sub>Profile image from [Giftbit on GitHub](https://github.com/Giftbit). No endorsement implied.</sub>

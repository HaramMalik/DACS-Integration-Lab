<a href="https://github.com/trycourier"><img align="right" src="https://avatars.githubusercontent.com/u/45976574?v=4" width="68" alt="Courier on GitHub"></a>

# Courier · message evidence

**If an agent sends two notifications to one customer, can a reviewer tell which message actually has a delivery record?**

[Product reference](https://www.courier.com/guides/ai-notifications/chapter-4-prompting-an-agent-to-build-notifications) · [Independent review logic](../review/replay.py) · [Synthetic inputs](../review/profiles.json)

A reviewer expects a specific message and recipient for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

| Synthetic observation | Review result |
| --- | --- |
| Same request, message and recipient, state **delivery reported** | Matched observation |
| Same references, state **queued** | Unconfirmed |
| Different request | Different request |
| Different message | Different message |
| Different recipient | Different recipient |
| Missing recipient | Incomplete |
| Unknown state | Unconfirmed |

## Reproduce from the repository root

```sh
python3 Evidence/review/replay.py courier
python3 -m unittest discover -s tests -p test_action_review.py -v
```

The offline comparison assumes a trusted mapping and a single normalized observation. It cannot establish authenticity, event ordering, delivery to a person or financial finality. No live provider calls, Demos transactions, product defect or partnership claims.

**Pilot question** · Can two reviewers independently reach the same decision on one redacted history and a swapped reference? Measure the review time for each. [Separate signed DACS lifecycle](../lifecycle.mjs) · [Verification limits](../../docs/standard.md)

<sub>Profile image from [Courier on GitHub](https://github.com/trycourier). No endorsement implied.</sub>

<a href="https://github.com/knocklabs"><img align="right" src="https://avatars.githubusercontent.com/u/73068294?v=4" width="68" alt="Knock on GitHub"></a>

# Knock · workflow message evidence

**Could a delivery update on one channel make an agent close a different channel’s pending message?**

[Product reference](https://docs.knock.app/send-notifications/message-statuses) · [Independent review logic](../review/replay.py) · [Synthetic inputs](../review/profiles.json)

A reviewer expects a specific workflow message and channel for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

| Synthetic observation | Review result |
| --- | --- |
| Same request, workflow message and channel, state **delivery reported** | Matched observation |
| Same references, state **sent** | Unconfirmed |
| Different request | Different request |
| Different workflow message | Different workflow message |
| Different channel | Different channel |
| Missing channel | Incomplete |
| Unknown state | Unconfirmed |

## Reproduce from the repository root

```sh
python3 Evidence/review/replay.py knock
python3 -m unittest discover -s tests -p test_action_review.py -v
```

The offline comparison assumes a trusted mapping and a single normalized observation. It cannot establish authenticity, event ordering, delivery to a person or financial finality. No live provider calls, Demos transactions, product defect or partnership claims.

**Pilot question** · Can two reviewers independently reach the same decision on one redacted history and a swapped reference? Measure the review time for each. [Separate signed DACS lifecycle](../lifecycle.mjs) · [Verification limits](../../docs/standard.md)

<sub>Profile image from [Knock on GitHub](https://github.com/knocklabs). No endorsement implied.</sub>

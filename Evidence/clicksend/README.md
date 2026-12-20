<a href="https://github.com/ClickSend"><img align="right" src="https://avatars.githubusercontent.com/u/15273660?v=4" width="68" alt="ClickSend on GitHub"></a>

# ClickSend · SMS message evidence

**If an agent submits two texts, can it show which message has a delivery receipt instead of relying on the batch response?**

[Product reference](https://developers.clicksend.com/docs/messaging/sms/other/view-specific-sms-receipt) · [Independent review logic](../review/replay.py) · [Synthetic inputs](../review/profiles.json)

A reviewer expects a specific SMS message and recipient for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

| Synthetic observation | Review result |
| --- | --- |
| Same request, SMS message and recipient, state **delivery reported** | Matched observation |
| Same references, state **submitted** | Unconfirmed |
| Different request | Different request |
| Different SMS message | Different SMS message |
| Different recipient | Different recipient |
| Missing recipient | Incomplete |
| Unknown state | Unconfirmed |

## Reproduce from the repository root

```sh
python3 Evidence/review/replay.py clicksend
python3 -m unittest discover -s tests -p test_action_review.py -v
```

The offline comparison assumes a trusted mapping and a single normalized observation. It cannot establish authenticity, event ordering, delivery to a person or financial finality. No live provider calls, Demos transactions, product defect or partnership claims.

**Pilot question** · Can two reviewers independently reach the same decision on one redacted history and a swapped reference? Measure the review time for each. [Separate signed DACS lifecycle](../lifecycle.mjs) · [Verification limits](../../docs/standard.md)

<sub>Profile image from [ClickSend on GitHub](https://github.com/ClickSend). No endorsement implied.</sub>

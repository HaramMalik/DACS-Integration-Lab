<a href="https://github.com/getbrevo"><img align="right" src="https://avatars.githubusercontent.com/u/130668736?v=4" width="68" alt="Brevo on GitHub"></a>

# Brevo · transactional message evidence

**When many events reach one webhook, can an agent trace delivery to the right message and recipient without relying on the webhook ID alone?**

[Product reference](https://developers.brevo.com/docs/transactional-webhooks) · [Independent review logic](../review/replay.py) · [Synthetic inputs](../review/profiles.json)

A reviewer expects a specific transactional message and recipient for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

| Synthetic observation | Review result |
| --- | --- |
| Same request, transactional message and recipient, state **delivery reported** | Matched observation |
| Same references, state **sent** | Unconfirmed |
| Different request | Different request |
| Different transactional message | Different transactional message |
| Different recipient | Different recipient |
| Missing recipient | Incomplete |
| Unknown state | Unconfirmed |

## Reproduce from the repository root

```sh
python3 Evidence/review/replay.py brevo
python3 -m unittest discover -s tests -p test_action_review.py -v
```

The offline comparison assumes a trusted mapping and a single normalized observation. It cannot establish authenticity, event ordering, delivery to a person or financial finality. No live provider calls, Demos transactions, product defect or partnership claims.

**Pilot question** · Can two reviewers independently reach the same decision on one redacted history and a swapped reference? Measure the review time for each. [Separate signed DACS lifecycle](../lifecycle.mjs) · [Verification limits](../../docs/standard.md)

<sub>Profile image from [Brevo on GitHub](https://github.com/getbrevo). No endorsement implied.</sub>

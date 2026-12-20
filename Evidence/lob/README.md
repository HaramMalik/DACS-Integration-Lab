<a href="https://github.com/lob"><img align="right" src="https://avatars.githubusercontent.com/u/4955790?v=4" width="68" alt="Lob on GitHub"></a>

# Lob · letter evidence

**When an agent mails two letters to one destination, can it tell which letter a later tracking event belongs to?**

[Product reference](https://www.lob.com/blog/what-you-can-do-with-lob-webhooks) · [Independent review logic](../review/replay.py) · [Synthetic inputs](../review/profiles.json)

A reviewer expects a specific letter and mailing request for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

| Synthetic observation | Review result |
| --- | --- |
| Same request, letter and mailing request, state **delivery reported** | Matched observation |
| Same references, state **mailed** | Unconfirmed |
| Different request | Different request |
| Different letter | Different letter |
| Different mailing request | Different mailing request |
| Missing mailing request | Incomplete |
| Unknown state | Unconfirmed |

## Reproduce from the repository root

```sh
python3 Evidence/review/replay.py lob
python3 -m unittest discover -s tests -p test_action_review.py -v
```

The offline comparison assumes a trusted mapping and a single normalized observation. It cannot establish authenticity, event ordering, delivery to a person or financial finality. No live provider calls, Demos transactions, product defect or partnership claims.

**Pilot question** · Can two reviewers independently reach the same decision on one redacted history and a swapped reference? Measure the review time for each. [Separate signed DACS lifecycle](../lifecycle.mjs) · [Verification limits](../../docs/standard.md)

<sub>Profile image from [Lob on GitHub](https://github.com/lob). No endorsement implied.</sub>

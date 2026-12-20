<a href="https://github.com/Reloadly"><img align="right" src="https://avatars.githubusercontent.com/u/27449653?v=4" width="68" alt="Reloadly on GitHub"></a>

# Reloadly · top-up transaction evidence

**When two airtime top-ups have the same value, can an agent tell which recipient’s transaction succeeded?**

[Product reference](https://www.reloadly.com/blog/how-does-the-get-top-up-status-endpoint-work/) · [Independent review logic](../review/replay.py) · [Synthetic inputs](../review/profiles.json)

A reviewer expects a specific top-up transaction and recipient reference for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

| Synthetic observation | Review result |
| --- | --- |
| Same request, top-up transaction and recipient reference, state **successful** | Matched observation |
| Same references, state **pending** | Unconfirmed |
| Different request | Different request |
| Different top-up transaction | Different top-up transaction |
| Different recipient reference | Different recipient reference |
| Missing recipient reference | Incomplete |
| Unknown state | Unconfirmed |

## Reproduce from the repository root

```sh
python3 Evidence/review/replay.py reloadly
python3 -m unittest discover -s tests -p test_action_review.py -v
```

The offline comparison assumes a trusted mapping and a single normalized observation. It cannot establish authenticity, event ordering, delivery to a person or financial finality. No live provider calls, Demos transactions, product defect or partnership claims.

**Pilot question** · Can two reviewers independently reach the same decision on one redacted history and a swapped reference? Measure the review time for each. [Separate signed DACS lifecycle](../lifecycle.mjs) · [Verification limits](../../docs/standard.md)

<sub>Profile image from [Reloadly on GitHub](https://github.com/Reloadly). No endorsement implied.</sub>

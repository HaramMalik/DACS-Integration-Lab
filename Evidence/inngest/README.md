<a href="https://github.com/inngest"><img align="right" src="https://avatars.githubusercontent.com/u/78935958?v=4" width="68" alt="Inngest on GitHub"></a>

# Inngest · function run evidence

**When one event starts multiple runs, how does a downstream agent know which run produced the result it needs?**

[Product reference](https://www.inngest.com/docs/examples/fetch-run-status-and-output) · [Independent review logic](../review/replay.py) · [Synthetic inputs](../review/profiles.json)

A reviewer expects a specific function run and triggering event for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

| Synthetic observation | Review result |
| --- | --- |
| Same request, function run and triggering event, state **completed** | Matched observation |
| Same references, state **started** | Unconfirmed |
| Different request | Different request |
| Different function run | Different function run |
| Different triggering event | Different triggering event |
| Missing triggering event | Incomplete |
| Unknown state | Unconfirmed |

## Reproduce from the repository root

```sh
python3 Evidence/review/replay.py inngest
python3 -m unittest discover -s tests -p test_action_review.py -v
```

The offline comparison assumes a trusted mapping and a single normalized observation. It cannot establish authenticity, event ordering, delivery to a person or financial finality. No live provider calls, Demos transactions, product defect or partnership claims.

**Pilot question** · Can two reviewers independently reach the same decision on one redacted history and a swapped reference? Measure the review time for each. [Separate signed DACS lifecycle](../lifecycle.mjs) · [Verification limits](../../docs/standard.md)

<sub>Profile image from [Inngest on GitHub](https://github.com/inngest). No endorsement implied.</sub>

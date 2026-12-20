<a href="https://github.com/windmill-labs"><img align="right" src="https://avatars.githubusercontent.com/u/98025271?v=4" width="68" alt="Windmill on GitHub"></a>

# Windmill · sub-job evidence

**When an agent retries a flow, can a reviewer identify which parent run produced a successful sub-job?**

[Product reference](https://www.windmill.dev/docs/advanced/cli/job) · [Independent review logic](../review/replay.py) · [Synthetic inputs](../review/profiles.json)

A reviewer expects a specific sub-job and parent flow for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

| Synthetic observation | Review result |
| --- | --- |
| Same request, sub-job and parent flow, state **success** | Matched observation |
| Same references, state **running** | Unconfirmed |
| Different request | Different request |
| Different sub-job | Different sub-job |
| Different parent flow | Different parent flow |
| Missing parent flow | Incomplete |
| Unknown state | Unconfirmed |

## Reproduce from the repository root

```sh
python3 Evidence/review/replay.py windmill
python3 -m unittest discover -s tests -p test_action_review.py -v
```

The offline comparison assumes a trusted mapping and a single normalized observation. It cannot establish authenticity, event ordering, delivery to a person or financial finality. No live provider calls, Demos transactions, product defect or partnership claims.

**Pilot question** · Can two reviewers independently reach the same decision on one redacted history and a swapped reference? Measure the review time for each. [Separate signed DACS lifecycle](../lifecycle.mjs) · [Verification limits](../../docs/standard.md)

<sub>Profile image from [Windmill on GitHub](https://github.com/windmill-labs). No endorsement implied.</sub>

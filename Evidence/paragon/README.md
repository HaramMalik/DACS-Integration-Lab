<a href="https://github.com/useparagon"><img align="right" src="https://avatars.githubusercontent.com/u/276478861?v=4" width="68" alt="Paragon on GitHub"></a>

# Paragon · workflow execution evidence

**If a workflow is run again for a different connected user, can a reviewer trace the outcome to the right execution?**

[Product reference](https://docs.useparagon.com/apis/task-history) · [Independent review logic](../review/replay.py) · [Synthetic inputs](../review/profiles.json)

A reviewer expects a specific workflow execution and connected user for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

| Synthetic observation | Review result |
| --- | --- |
| Same request, workflow execution and connected user, state **completed** | Matched observation |
| Same references, state **started** | Unconfirmed |
| Different request | Different request |
| Different workflow execution | Different workflow execution |
| Different connected user | Different connected user |
| Missing connected user | Incomplete |
| Unknown state | Unconfirmed |

## Reproduce from the repository root

```sh
python3 Evidence/review/replay.py paragon
python3 -m unittest discover -s tests -p test_action_review.py -v
```

The offline comparison assumes a trusted mapping and a single normalized observation. It cannot establish authenticity, event ordering, delivery to a person or financial finality. No live provider calls, Demos transactions, product defect or partnership claims.

**Pilot question** · Can two reviewers independently reach the same decision on one redacted history and a swapped reference? Measure the review time for each. [Separate signed DACS lifecycle](../lifecycle.mjs) · [Verification limits](../../docs/standard.md)

<sub>Profile image from [Paragon on GitHub](https://github.com/useparagon). No endorsement implied.</sub>

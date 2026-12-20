<a href="https://github.com/merge-api"><img align="right" src="https://avatars.githubusercontent.com/u/63970678?v=4" width="68" alt="Merge on GitHub"></a>

# Merge · Agent Handler logs across accounts

**If two linked accounts run the same action, can support reconstruct the right call without sharing the customer payload?**

A result tied to another linked account failed the check even when the tool name matched.

[Product reference](https://docs.merge.dev/merge-agent-handler/observe/tool-call-logs) · [Synthetic profile](../profiles.json) · [Comparison code](../replay.py) · [Expected decisions](../../../tests/test_mcp_profiles.py)

## Reproduce the review

From the lab root with Python 3.10 or later:

```sh
python3 Evidence/mcp/replay.py merge
python3 -m unittest discover -s tests -p test_mcp_profiles.py -v
```

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different linked account, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

## Scope and pilot

The lab models **connector action** using a synthetic linked account reference and a trusted expected result. These are local labels. The [shared MCP comparison](../) uses the same eleven scenarios for each profile. No live Merge service was tested. The result cannot establish authentication, billability, delivery or a product defect.

A pilot would map one redacted exchange, swap the linked account reference, and compare two reviewers’ decisions and review time. The [signed DACS replay](../../lifecycle.mjs) uses separate records.

<sub>Profile image from [Merge on GitHub](https://github.com/merge-api). Independent work, no endorsement implied.</sub>

<a href="https://github.com/PostHog"><img align="right" src="https://avatars.githubusercontent.com/u/60330232?v=4" width="68" alt="PostHog on GitHub"></a>

# PostHog · AI spend by MCP call

**For an AI-powered MCP tool that incurs spend, how would support trace a charge back to the right project and call?**

The right request ID with the wrong project failed, and a duplicate observation counted once.

[Product reference](https://posthog.com/docs/model-context-protocol) · [Synthetic profile](../profiles.json) · [Comparison code](../replay.py) · [Expected decisions](../../../tests/test_mcp_profiles.py)

## Reproduce the review

From the lab root with Python 3.10 or later:

```sh
python3 Evidence/mcp/replay.py posthog
python3 -m unittest discover -s tests -p test_mcp_profiles.py -v
```

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different project, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

## Scope and pilot

The lab models **AI analysis** using a synthetic project reference and a trusted expected result. These are local labels. The [shared MCP comparison](../) uses the same eleven scenarios for each profile. No live PostHog service was tested. The result cannot establish authentication, billability, delivery or a product defect.

A pilot would map one redacted exchange, swap the project reference, and compare two reviewers’ decisions and review time. The [signed DACS replay](../../lifecycle.mjs) uses separate records.

<sub>Profile image from [PostHog on GitHub](https://github.com/PostHog). Independent work, no endorsement implied.</sub>

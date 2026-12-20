<a href="https://github.com/BetterStackHQ"><img align="right" src="https://avatars.githubusercontent.com/u/85562337?v=4" width="68" alt="Better Stack on GitHub"></a>

# Better Stack · incident log attribution

**When an incident spans two services, can an agent show which telemetry source backed the log excerpt it cited?**

A source swap failed the comparison without exposing real log lines.

[Product reference](https://betterstack.com/docs/mcp/) · [Synthetic profile](../profiles.json) · [Comparison code](../replay.py) · [Expected decisions](../../../tests/test_mcp_profiles.py)

## Reproduce the review

From the lab root with Python 3.10 or later:

```sh
python3 Evidence/mcp/replay.py better-stack
python3 -m unittest discover -s tests -p test_mcp_profiles.py -v
```

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different telemetry source, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

## Scope and pilot

The lab models **log query** using a synthetic telemetry source reference and a trusted expected result. These are local labels. The [shared MCP comparison](../) uses the same eleven scenarios for each profile. No live Better Stack service was tested. The result cannot establish authentication, billability, delivery or a product defect.

A pilot would map one redacted exchange, swap the telemetry source reference, and compare two reviewers’ decisions and review time. The [signed DACS replay](../../lifecycle.mjs) uses separate records.

<sub>Profile image from [Better Stack on GitHub](https://github.com/BetterStackHQ). Independent work, no endorsement implied.</sub>

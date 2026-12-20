<a href="https://github.com/honeycombio"><img align="right" src="https://avatars.githubusercontent.com/u/15988027?v=4" width="68" alt="Honeycomb on GitHub"></a>

# Honeycomb · MCP telemetry attribution

**When a team connects a second dataset, can a reviewer trace an agent’s answer back to the correct telemetry query?**

The same query against another dataset stayed unmatched.

[Product reference](https://changelog.honeycomb.io/new-onboard-with-honeycomb-mcp-343984) · [Synthetic profile](../profiles.json) · [Comparison code](../replay.py) · [Expected decisions](../../../tests/test_mcp_profiles.py)

## Reproduce the review

From the lab root with Python 3.10 or later:

```sh
python3 Evidence/mcp/replay.py honeycomb
python3 -m unittest discover -s tests -p test_mcp_profiles.py -v
```

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different dataset, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

## Scope and pilot

The lab models **telemetry query** using a synthetic dataset reference and a trusted expected result. These are local labels. The [shared MCP comparison](../) uses the same eleven scenarios for each profile. No live Honeycomb service was tested. The result cannot establish authentication, billability, delivery or a product defect.

A pilot would map one redacted exchange, swap the dataset reference, and compare two reviewers’ decisions and review time. The [signed DACS replay](../../lifecycle.mjs) uses separate records.

<sub>Profile image from [Honeycomb on GitHub](https://github.com/honeycombio). Independent work, no endorsement implied.</sub>

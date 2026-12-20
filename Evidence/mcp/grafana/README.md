<a href="https://github.com/grafana"><img align="right" src="https://avatars.githubusercontent.com/u/7195757?v=4" width="68" alt="Grafana on GitHub"></a>

# Grafana · dashboard data source evidence

**When two dashboards use the same query against different sources, can an agent show which source backed its answer?**

A result from a different data source stayed unmatched.

[Product reference](https://grafana.com/docs/grafana/latest/ai-tools/mcp/introduction/) · [Synthetic profile](../profiles.json) · [Comparison code](../replay.py) · [Expected decisions](../../../tests/test_mcp_profiles.py)

## Reproduce the review

From the lab root with Python 3.10 or later:

```sh
python3 Evidence/mcp/replay.py grafana
python3 -m unittest discover -s tests -p test_mcp_profiles.py -v
```

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different data source, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

## Scope and pilot

The lab models **dashboard query** using a synthetic data source reference and a trusted expected result. These are local labels. The [shared MCP comparison](../) uses the same eleven scenarios for each profile. No live Grafana service was tested. The result cannot establish authentication, billability, delivery or a product defect.

A pilot would map one redacted exchange, swap the data source reference, and compare two reviewers’ decisions and review time. The [signed DACS replay](../../lifecycle.mjs) uses separate records.

<sub>Profile image from [Grafana on GitHub](https://github.com/grafana). Independent work, no endorsement implied.</sub>

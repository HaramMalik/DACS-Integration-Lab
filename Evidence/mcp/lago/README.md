<a href="https://github.com/getlago"><img align="right" src="https://avatars.githubusercontent.com/u/75492405?v=4" width="68" alt="Lago on GitHub"></a>

# Lago · MCP usage reconciliation

**When an agent reads billing data over MCP, can finance link a disputed usage event to the exact request?**

A repeated observation counted once, and a different usage event went to review.

[Product reference](https://getlago.com/solutions/industries/ai) · [Synthetic profile](../profiles.json) · [Comparison code](../replay.py) · [Expected decisions](../../../tests/test_mcp_profiles.py)

## Reproduce the review

From the lab root with Python 3.10 or later:

```sh
python3 Evidence/mcp/replay.py lago
python3 -m unittest discover -s tests -p test_mcp_profiles.py -v
```

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different usage event, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

## Scope and pilot

The lab models **usage lookup** using a synthetic usage event reference and a trusted expected result. These are local labels. The [shared MCP comparison](../) uses the same eleven scenarios for each profile. No live Lago service was tested. The result cannot establish authentication, billability, delivery or a product defect.

A pilot would map one redacted exchange, swap the usage event reference, and compare two reviewers’ decisions and review time. The [signed DACS replay](../../lifecycle.mjs) uses separate records.

<sub>Profile image from [Lago on GitHub](https://github.com/getlago). Independent work, no endorsement implied.</sub>

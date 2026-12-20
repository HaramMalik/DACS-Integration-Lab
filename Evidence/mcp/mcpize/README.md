<a href="https://github.com/mcpize"><img align="right" src="https://avatars.githubusercontent.com/u/246917107?v=4" width="68" alt="MCPize on GitHub"></a>

# MCPize · pay-per-call reconciliation

**Can a merchant reconcile a USDC pay-per-call record when two tool calls return the same output?**

An observation carrying a different charge reference stayed unmatched, even with identical output.

[Product reference](https://mcpize.com/docs/monetization) · [Synthetic profile](../profiles.json) · [Comparison code](../replay.py) · [Expected decisions](../../../tests/test_mcp_profiles.py)

## Reproduce the review

From the lab root with Python 3.10 or later:

```sh
python3 Evidence/mcp/replay.py mcpize
python3 -m unittest discover -s tests -p test_mcp_profiles.py -v
```

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different charge reference, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

## Scope and pilot

The lab models **paid tool** using a synthetic charge reference reference and a trusted expected result. These are local labels. The [shared MCP comparison](../) uses the same eleven scenarios for each profile. No live MCPize service was tested. The result cannot establish authentication, billability, delivery or a product defect.

A pilot would map one redacted exchange, swap the charge reference reference, and compare two reviewers’ decisions and review time. The [signed DACS replay](../../lifecycle.mjs) uses separate records.

<sub>Profile image from [MCPize on GitHub](https://github.com/mcpize). Independent work, no endorsement implied.</sub>

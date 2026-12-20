<a href="https://github.com/e2b-dev"><img align="right" src="https://avatars.githubusercontent.com/u/129434473?v=4" width="68" alt="E2B on GitHub"></a>

# E2B · MCP evidence after a sandbox restart

**If a sandbox restarts and a client reuses a request number, can a reviewer identify which sandbox returned the result?**

A matching numeric ID in a different session failed the check.

[Product reference](https://e2b.dev/integrations/mcp) · [Synthetic profile](../profiles.json) · [Comparison code](../replay.py) · [Expected decisions](../../../tests/test_mcp_profiles.py)

## Reproduce the review

From the lab root with Python 3.10 or later:

```sh
python3 Evidence/mcp/replay.py e2b
python3 -m unittest discover -s tests -p test_mcp_profiles.py -v
```

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different sandbox, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

## Scope and pilot

The lab models **sandbox tool** using a synthetic sandbox reference and a trusted expected result. These are local labels. The [shared MCP comparison](../) uses the same eleven scenarios for each profile. No live E2B service was tested. The result cannot establish authentication, billability, delivery or a product defect.

A pilot would map one redacted exchange, swap the sandbox reference, and compare two reviewers’ decisions and review time. The [signed DACS replay](../../lifecycle.mjs) uses separate records.

<sub>Profile image from [E2B on GitHub](https://github.com/e2b-dev). Independent work, no endorsement implied.</sub>

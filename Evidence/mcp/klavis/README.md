<a href="https://github.com/Klavis-AI"><img align="right" src="https://avatars.githubusercontent.com/u/205720652?v=4" width="68" alt="Klavis on GitHub"></a>

# Klavis · Strata calls across user connections

**If two users call the same helper through Strata, can a reviewer separate their results after a retry?**

A response associated with another user connection stayed unmatched.

[Product reference](https://www.klavis.ai/mcp-server-connections/helper-tools) · [Synthetic profile](../profiles.json) · [Comparison code](../replay.py) · [Expected decisions](../../../tests/test_mcp_profiles.py)

## Reproduce the review

From the lab root with Python 3.10 or later:

```sh
python3 Evidence/mcp/replay.py klavis
python3 -m unittest discover -s tests -p test_mcp_profiles.py -v
```

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different user connection, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

## Scope and pilot

The lab models **helper action** using a synthetic user connection reference and a trusted expected result. These are local labels. The [shared MCP comparison](../) uses the same eleven scenarios for each profile. No live Klavis service was tested. The result cannot establish authentication, billability, delivery or a product defect.

A pilot would map one redacted exchange, swap the user connection reference, and compare two reviewers’ decisions and review time. The [signed DACS replay](../../lifecycle.mjs) uses separate records.

<sub>Profile image from [Klavis on GitHub](https://github.com/Klavis-AI). Independent work, no endorsement implied.</sub>

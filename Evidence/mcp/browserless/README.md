<a href="https://github.com/browserless"><img align="right" src="https://avatars.githubusercontent.com/u/51244358?v=4" width="68" alt="Browserless on GitHub"></a>

# Browserless · screenshot evidence across sessions

**If an agent captures the same page in two browser sessions, which screenshot belongs to the approved run?**

The same request number in a different session failed. A changed artifact reference also triggered review.

[Product reference](https://docs.browserless.io/mcp/overview) · [Synthetic profile](../profiles.json) · [Comparison code](../replay.py) · [Expected decisions](../../../tests/test_mcp_profiles.py)

## Reproduce the review

From the lab root with Python 3.10 or later:

```sh
python3 Evidence/mcp/replay.py browserless
python3 -m unittest discover -s tests -p test_mcp_profiles.py -v
```

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different browser session, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

## Scope and pilot

The lab models **screenshot** using a synthetic browser session reference and a trusted expected result. These are local labels. The [shared MCP comparison](../) uses the same eleven scenarios for each profile. No live Browserless service was tested. The result cannot establish authentication, billability, delivery or a product defect.

A pilot would map one redacted exchange, swap the browser session reference, and compare two reviewers’ decisions and review time. The [signed DACS replay](../../lifecycle.mjs) uses separate records.

<sub>Profile image from [Browserless on GitHub](https://github.com/browserless). Independent work, no endorsement implied.</sub>

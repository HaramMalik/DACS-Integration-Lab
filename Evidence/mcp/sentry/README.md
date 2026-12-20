<a href="https://github.com/getsentry"><img align="right" src="https://avatars.githubusercontent.com/u/1396951?v=4" width="68" alt="Sentry on GitHub"></a>

# Sentry · issue searches across projects

**If the same error appears in two projects, can an agent prove which project its issue search actually targeted?**

A request without a response stayed unresolved, and a result from another project failed the match.

[Product reference](https://blog.sentry.io/smarter-debugging-sentry-mcp-cursor/) · [Synthetic profile](../profiles.json) · [Comparison code](../replay.py) · [Expected decisions](../../../tests/test_mcp_profiles.py)

## Reproduce the review

From the lab root with Python 3.10 or later:

```sh
python3 Evidence/mcp/replay.py sentry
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

The lab models **search_issues** using a synthetic project reference and a trusted expected result. These are local labels. The [shared MCP comparison](../) uses the same eleven scenarios for each profile. No live Sentry service was tested. The result cannot establish authentication, billability, delivery or a product defect.

A pilot would map one redacted exchange, swap the project reference, and compare two reviewers’ decisions and review time. The [signed DACS replay](../../lifecycle.mjs) uses separate records.

<sub>Profile image from [Sentry on GitHub](https://github.com/getsentry). Independent work, no endorsement implied.</sub>

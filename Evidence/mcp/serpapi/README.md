<a href="https://github.com/serpapi"><img align="right" src="https://avatars.githubusercontent.com/u/34724717?v=4" width="68" alt="SerpApi on GitHub"></a>

# SerpApi · search engine attribution

**When an agent uses one search tool across engines, can a reviewer identify which engine returned the cited result?**

A different engine failed the match even with identical query text.

[Product reference](https://www.serpapi.com/blog/top-5-practical-use-cases-for-serpapi-mcp-server-in-ai-agents/) · [Synthetic profile](../profiles.json) · [Comparison code](../replay.py) · [Expected decisions](../../../tests/test_mcp_profiles.py)

## Reproduce the review

From the lab root with Python 3.10 or later:

```sh
python3 Evidence/mcp/replay.py serpapi
python3 -m unittest discover -s tests -p test_mcp_profiles.py -v
```

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different search engine, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

## Scope and pilot

The lab models **search** using a synthetic search engine reference and a trusted expected result. These are local labels. The [shared MCP comparison](../) uses the same eleven scenarios for each profile. No live SerpApi service was tested. The result cannot establish authentication, billability, delivery or a product defect.

A pilot would map one redacted exchange, swap the search engine reference, and compare two reviewers’ decisions and review time. The [signed DACS replay](../../lifecycle.mjs) uses separate records.

<sub>Profile image from [SerpApi on GitHub](https://github.com/serpapi). Independent work, no endorsement implied.</sub>

<a href="https://github.com/ScrapeGraphAI"><img align="right" src="https://avatars.githubusercontent.com/u/171017415?v=4" width="68" alt="ScrapeGraphAI on GitHub"></a>

# ScrapeGraphAI · source attribution for extracted pricing

**If an agent extracts pricing from several pages, how can a reviewer spot a row attributed to the wrong source?**

A source swap and a changed extraction result each triggered review.

[Product reference](https://scrapegraphai.com/blog/scrapegraphai-mcp-server) · [Synthetic profile](../profiles.json) · [Comparison code](../replay.py) · [Expected decisions](../../../tests/test_mcp_profiles.py)

## Reproduce the review

From the lab root with Python 3.10 or later:

```sh
python3 Evidence/mcp/replay.py scrapegraphai
python3 -m unittest discover -s tests -p test_mcp_profiles.py -v
```

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different source page, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

## Scope and pilot

The lab models **structured extraction** using a synthetic source page reference and a trusted expected result. These are local labels. The [shared MCP comparison](../) uses the same eleven scenarios for each profile. No live ScrapeGraphAI service was tested. The result cannot establish authentication, billability, delivery or a product defect.

A pilot would map one redacted exchange, swap the source page reference, and compare two reviewers’ decisions and review time. The [signed DACS replay](../../lifecycle.mjs) uses separate records.

<sub>Profile image from [ScrapeGraphAI on GitHub](https://github.com/ScrapeGraphAI). Independent work, no endorsement implied.</sub>

<a href="https://github.com/apideck-libraries"><img align="right" src="https://avatars.githubusercontent.com/u/73573473?v=4" width="68" alt="Apideck on GitHub"></a>

# Apideck · dynamic MCP execution

**When two requests both say execute_tool, can a reviewer tell which underlying action was authorized?**

The wrapper name matched, but a changed action in the arguments triggered review.

[Product reference](https://www.apideck.com/mcp-server) · [Synthetic profile](../profiles.json) · [Comparison code](../replay.py) · [Expected decisions](../../../tests/test_mcp_profiles.py)

## Reproduce the review

From the lab root with Python 3.10 or later:

```sh
python3 Evidence/mcp/replay.py apideck
python3 -m unittest discover -s tests -p test_mcp_profiles.py -v
```

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different connection, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

## Scope and pilot

The lab models **execute_tool** using a synthetic connection reference and a trusted expected result. These are local labels. The [shared MCP comparison](../) uses the same eleven scenarios for each profile. No live Apideck service was tested. The result cannot establish authentication, billability, delivery or a product defect.

A pilot would map one redacted exchange, swap the connection reference, and compare two reviewers’ decisions and review time. The [signed DACS replay](../../lifecycle.mjs) uses separate records.

<sub>Profile image from [Apideck on GitHub](https://github.com/apideck-libraries). Independent work, no endorsement implied.</sub>

<a href="https://github.com/tursodatabase"><img align="right" src="https://avatars.githubusercontent.com/u/139391156?v=4" width="68" alt="Turso on GitHub"></a>

# Turso · MCP query origin

**Could an agent accidentally use a staging query result to answer a production request with the same SQL?**

A staging database reference could not satisfy the production request.

[Product reference](https://turso.tech/blog/introducing-the-turso-database-mcp-server) · [Synthetic profile](../profiles.json) · [Comparison code](../replay.py) · [Expected decisions](../../../tests/test_mcp_profiles.py)

## Reproduce the review

From the lab root with Python 3.10 or later:

```sh
python3 Evidence/mcp/replay.py turso
python3 -m unittest discover -s tests -p test_mcp_profiles.py -v
```

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different database, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

## Scope and pilot

The lab models **database query** using a synthetic database reference and a trusted expected result. These are local labels. The [shared MCP comparison](../) uses the same eleven scenarios for each profile. No live Turso service was tested. The result cannot establish authentication, billability, delivery or a product defect.

A pilot would map one redacted exchange, swap the database reference, and compare two reviewers’ decisions and review time. The [signed DACS replay](../../lifecycle.mjs) uses separate records.

<sub>Profile image from [Turso on GitHub](https://github.com/tursodatabase). Independent work, no endorsement implied.</sub>

<a href="https://github.com/upstash"><img align="right" src="https://avatars.githubusercontent.com/u/74989412?v=4" width="68" alt="Upstash on GitHub"></a>

# Upstash · Redis results across databases

**When an agent inspects two Redis databases, can a reviewer identify which one supplied a particular result?**

Switching the database reference invalidated the match even with identical query text.

[Product reference](https://upstash.com/blog/upstash-has-a-remote-mcp-server-now) · [Synthetic profile](../profiles.json) · [Comparison code](../replay.py) · [Expected decisions](../../../tests/test_mcp_profiles.py)

## Reproduce the review

From the lab root with Python 3.10 or later:

```sh
python3 Evidence/mcp/replay.py upstash
python3 -m unittest discover -s tests -p test_mcp_profiles.py -v
```

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different Redis database, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

## Scope and pilot

The lab models **resource lookup** using a synthetic Redis database reference and a trusted expected result. These are local labels. The [shared MCP comparison](../) uses the same eleven scenarios for each profile. No live Upstash service was tested. The result cannot establish authentication, billability, delivery or a product defect.

A pilot would map one redacted exchange, swap the Redis database reference, and compare two reviewers’ decisions and review time. The [signed DACS replay](../../lifecycle.mjs) uses separate records.

<sub>Profile image from [Upstash on GitHub](https://github.com/upstash). Independent work, no endorsement implied.</sub>

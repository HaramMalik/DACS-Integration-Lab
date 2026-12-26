# Upstash · Redis results across databases

**When an agent inspects two Redis databases, can a reviewer identify which one supplied a particular result?**

Switching the database reference invalidated the match even with identical query text.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://upstash.com/blog/upstash-has-a-remote-mcp-server-now)

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different Redis database, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

[Evidence index](../../../Evidence/README.md) · [Private engineering](../../../Portfolio/SERVICES.md)

# E2B · MCP evidence after a sandbox restart

**If a sandbox restarts and a client reuses a request number, can a reviewer identify which sandbox returned the result?**

A matching numeric ID in a different session failed the check.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://e2b.dev/integrations/mcp)

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different sandbox, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

[Evidence index](../../../Evidence/README.md) · [Private engineering](../../../Portfolio/SERVICES.md)

# Honeycomb · MCP telemetry attribution

**When a team connects a second dataset, can a reviewer trace an agent’s answer back to the correct telemetry query?**

The same query against another dataset stayed unmatched.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://changelog.honeycomb.io/new-onboard-with-honeycomb-mcp-343984)

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different dataset, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

[Evidence index](../../../Evidence/README.md) · [Private engineering](../../../Portfolio/SERVICES.md)

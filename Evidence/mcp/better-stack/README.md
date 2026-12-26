# Better Stack · incident log attribution

**When an incident spans two services, can an agent show which telemetry source backed the log excerpt it cited?**

A source swap failed the comparison without exposing real log lines.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://betterstack.com/docs/mcp/)

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different telemetry source, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

[Evidence index](../../../Evidence/README.md) · [Private engineering](../../../Portfolio/SERVICES.md)

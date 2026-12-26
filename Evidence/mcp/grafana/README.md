# Grafana · dashboard data source evidence

**When two dashboards use the same query against different sources, can an agent show which source backed its answer?**

A result from a different data source stayed unmatched.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://grafana.com/docs/grafana/latest/ai-tools/mcp/introduction/)

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different data source, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

[Evidence index](../../../Evidence/README.md) · [Private engineering](../../../Portfolio/SERVICES.md)

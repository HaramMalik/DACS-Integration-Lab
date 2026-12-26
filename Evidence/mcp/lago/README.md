# Lago · MCP usage reconciliation

**When an agent reads billing data over MCP, can finance link a disputed usage event to the exact request?**

A repeated observation counted once, and a different usage event went to review.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://getlago.com/solutions/industries/ai)

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different usage event, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

[Evidence index](../../../Evidence/README.md) · [Private engineering](../../../Portfolio/SERVICES.md)

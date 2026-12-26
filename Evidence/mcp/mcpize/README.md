# MCPize · pay-per-call reconciliation

**Can a merchant reconcile a USDC pay-per-call record when two tool calls return the same output?**

An observation carrying a different charge reference stayed unmatched, even with identical output.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://mcpize.com/docs/monetization)

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different charge reference, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

[Evidence index](../../../Evidence/README.md) · [Private engineering](../../../Portfolio/SERVICES.md)

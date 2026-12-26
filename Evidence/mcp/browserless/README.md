# Browserless · screenshot evidence across sessions

**If an agent captures the same page in two browser sessions, which screenshot belongs to the approved run?**

The same request number in a different session failed. A changed artifact reference also triggered review.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://docs.browserless.io/mcp/overview)

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different browser session, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

[Evidence index](../../../Evidence/README.md) · [Private engineering](../../../Portfolio/SERVICES.md)

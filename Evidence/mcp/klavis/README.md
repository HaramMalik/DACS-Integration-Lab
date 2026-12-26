# Klavis · Strata calls across user connections

**If two users call the same helper through Strata, can a reviewer separate their results after a retry?**

A response associated with another user connection stayed unmatched.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://www.klavis.ai/mcp-server-connections/helper-tools)

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different user connection, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

[Evidence index](../../../Evidence/README.md) · [Private engineering](../../../Portfolio/SERVICES.md)

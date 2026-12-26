# Parallel · research task attribution

**If two research tasks finish out of order, can an agent show which result belongs to the original brief?**

An answer associated with a different task failed even when the tool name matched.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://parallel.ai/mcp)

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different research task, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

[Evidence index](../../../Evidence/README.md) · [Private engineering](../../../Portfolio/SERVICES.md)

# Sentry · issue searches across projects

**If the same error appears in two projects, can an agent prove which project its issue search actually targeted?**

A request without a response stayed unresolved, and a result from another project failed the match.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://blog.sentry.io/smarter-debugging-sentry-mcp-cursor/)

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different project, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

[Evidence index](../../../Evidence/README.md) · [Private engineering](../../../Portfolio/SERVICES.md)

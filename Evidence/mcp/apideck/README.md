# Apideck · dynamic MCP execution

**When two requests both say execute_tool, can a reviewer tell which underlying action was authorized?**

The wrapper name matched, but a changed action in the arguments triggered review.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://www.apideck.com/mcp-server)

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different connection, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

[Evidence index](../../../Evidence/README.md) · [Private engineering](../../../Portfolio/SERVICES.md)

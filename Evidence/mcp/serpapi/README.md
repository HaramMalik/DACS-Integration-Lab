# SerpApi · search engine attribution

**When an agent uses one search tool across engines, can a reviewer identify which engine returned the cited result?**

A different engine failed the match even with identical query text.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://www.serpapi.com/blog/top-5-practical-use-cases-for-serpapi-mcp-server-in-ai-agents/)

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different search engine, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

[Evidence index](../../../Evidence/README.md) · [Private engineering](../../../Portfolio/SERVICES.md)

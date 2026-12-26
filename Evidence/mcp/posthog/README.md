# PostHog · AI spend by MCP call

**For an AI-powered MCP tool that incurs spend, how would support trace a charge back to the right project and call?**

The right request ID with the wrong project failed, and a duplicate observation counted once.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://posthog.com/docs/model-context-protocol)

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different project, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

[Evidence index](../../../Evidence/README.md) · [Private engineering](../../../Portfolio/SERVICES.md)

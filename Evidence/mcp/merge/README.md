# Merge · Agent Handler logs across accounts

**If two linked accounts run the same action, can support reconstruct the right call without sharing the customer payload?**

A result tied to another linked account failed the check even when the tool name matched.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://docs.merge.dev/merge-agent-handler/observe/tool-call-logs)

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different linked account, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

[Evidence index](../../../Evidence/README.md) · [Private engineering](../../../Portfolio/SERVICES.md)

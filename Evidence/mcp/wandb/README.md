# Weights & Biases · Weave report provenance

**Can an agent-generated report show which Weave run supplied a result when an evaluation is repeated?**

An observation from another run did not match, even when the report request was identical.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://wandb.ai/site/mcp/)

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different Weave run, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

[Evidence index](../../../Evidence/README.md) · [Private engineering](../../../Portfolio/SERVICES.md)

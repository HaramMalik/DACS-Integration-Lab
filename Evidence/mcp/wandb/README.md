<a href="https://github.com/wandb"><img align="right" src="https://avatars.githubusercontent.com/u/26401354?v=4" width="68" alt="Weights & Biases on GitHub"></a>

# Weights & Biases · Weave report provenance

**Can an agent-generated report show which Weave run supplied a result when an evaluation is repeated?**

An observation from another run did not match, even when the report request was identical.

[Product reference](https://wandb.ai/site/mcp/) · [Synthetic profile](../profiles.json) · [Comparison code](../replay.py) · [Expected decisions](../../../tests/test_mcp_profiles.py)

## Reproduce the review

From the lab root with Python 3.10 or later:

```sh
python3 Evidence/mcp/replay.py wandb
python3 -m unittest discover -s tests -p test_mcp_profiles.py -v
```

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different Weave run, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

## Scope and pilot

The lab models **trace summary** using a synthetic Weave run reference and a trusted expected result. These are local labels. The [shared MCP comparison](../) uses the same eleven scenarios for each profile. No live Weights & Biases service was tested. The result cannot establish authentication, billability, delivery or a product defect.

A pilot would map one redacted exchange, swap the Weave run reference, and compare two reviewers’ decisions and review time. The [signed DACS replay](../../lifecycle.mjs) uses separate records.

<sub>Profile image from [Weights & Biases on GitHub](https://github.com/wandb). Independent work, no endorsement implied.</sub>

<a href="https://github.com/stacklok"><img align="right" src="https://avatars.githubusercontent.com/u/110237746?v=4" width="68" alt="Stacklok on GitHub"></a>

# Stacklok · ToolHive audit evidence

**When ToolHive routes identically named tools to different servers, can an auditor trace which instance answered?**

An audit observation for a different server instance could not close the request.

[Product reference](https://docs.stacklok.com/toolhive/guides-k8s/logging) · [Synthetic profile](../profiles.json) · [Comparison code](../replay.py) · [Expected decisions](../../../tests/test_mcp_profiles.py)

## Reproduce the review

From the lab root with Python 3.10 or later:

```sh
python3 Evidence/mcp/replay.py stacklok
python3 -m unittest discover -s tests -p test_mcp_profiles.py -v
```

| Observation | Local decision |
| --- | --- |
| Matching exchange, even if observed twice | Count one exchange |
| Missing response | Leave unconfirmed |
| Different server instance, session, arguments or response ID type | Reject the match |
| Protocol or tool error | Keep the error distinct from success |
| Different output, including after a match | Flag for review |

## Scope and pilot

The lab models **gateway call** using a synthetic server instance reference and a trusted expected result. These are local labels. The [shared MCP comparison](../) uses the same eleven scenarios for each profile. No live Stacklok service was tested. The result cannot establish authentication, billability, delivery or a product defect.

A pilot would map one redacted exchange, swap the server instance reference, and compare two reviewers’ decisions and review time. The [signed DACS replay](../../lifecycle.mjs) uses separate records.

<sub>Profile image from [Stacklok on GitHub](https://github.com/stacklok). Independent work, no endorsement implied.</sub>

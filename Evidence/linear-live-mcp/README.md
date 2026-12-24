# DACS Integration Lab — Live Linear MCP comparison

**24 December 2026 (UTC).** This test used Linear’s live MCP integration in a personal test team with synthetic issues. Issue and account identifiers have been redacted. No production data, customer records, or credentials are included.

## Observed in Linear

| Step | Intended issue A | Same-title control B |
|---|---|---|
| Before | Todo | Todo |
| After first update by issue UUID | In Progress | Todo |
| After one identical retry | In Progress | Todo |
| Status transitions shown by Linear after the retry | One: Todo → In Progress | None |

Both update calls acknowledged issue A. Independent issue readback and the activity query confirmed the actual change. The retry did not add a second status transition or alter either issue’s recorded update timestamp. **Linear’s native evidence was enough to confirm the target and the one observed status transition in this case.** This does not establish a Linear defect.

## What DACS adds, and what it does not

The [pinned Lab verifier](https://github.com/HaramMalik/DACS-Integration-Lab/blob/c07237d8a4830493bb4d6e38b65c9b8955f024d5/Evidence/mcp-actions/README.md#linear) compared the expected issue and status from the caller’s test plan with records derived from Linear’s history and readback. The live result and the re-observed event were both **consistent**. Two local controls returned **mismatch** for a different expected issue and **incomplete** for absent activity. These controls did not modify Linear.

The activity result returned the issue, timestamp, actor, and status transition. It did not expose a client intent ID or logical retry ID in the response we inspected. The Lab supplied that session context and derived the comparison key from the observed issue, timestamp, type, and transition; it is not a Linear-issued event ID. A portable link between caller intent and the existing audit record could be useful across systems; whether Linear customers need it is unvalidated. No signed receipt, production integration, or DACS conformance claim is made.

## Redacted observations

```json
{
  "source": "Live Linear MCP, personal test team; issue identifiers replaced with aliases.",
  "attempts": [
    {
      "at": "2026-12-24T00:53:40.706Z",
      "acknowledgedIssue": "issue-A"
    },
    {
      "at": "2026-12-24T00:53:46.607Z",
      "acknowledgedIssue": "issue-A"
    }
  ],
  "before": {
    "issue-A": "Todo",
    "issue-B": "Todo"
  },
  "after_first": {
    "issue-A": "In Progress",
    "issue-B": "Todo"
  },
  "after_retry": {
    "issue-A": "In Progress",
    "issue-B": "Todo"
  },
  "history_after_first": {
    "issue-A": [
      {
        "at": "2026-12-24T00:53:43.366Z",
        "type": "status_change",
        "description": "Changed status from \"Todo\" to \"In Progress\""
      }
    ],
    "issue-B": []
  },
  "history_after_retry": {
    "issue-A": [
      {
        "at": "2026-12-24T00:53:43.366Z",
        "type": "status_change",
        "description": "Changed status from \"Todo\" to \"In Progress\""
      }
    ],
    "issue-B": []
  }
}
```

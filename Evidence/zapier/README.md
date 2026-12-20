<a href="https://github.com/zapier"><img align="right" src="https://avatars.githubusercontent.com/u/1261889?v=4" width="72" alt="Zapier GitHub profile"></a>

# Reconciling a Slack action requested through Zapier MCP

A scheduling acknowledgement records a request for a future post. What evidence would support a claim that a post appeared? This local example separates the two events for a DACS receipt reviewer.

Run from the lab root with Node.js 24. No accounts, credentials or network requests are involved.

```sh
node Evidence/zapier/replay.mjs
node Evidence/zapier/scheduled.mjs
```

[15 action cases](results.json) · [13 scheduling cases](scheduled.txt) · [Action logic](replay.mjs) · [Scheduling logic](scheduled.mjs)

## Evidence model

| Evidence | Interpretation |
|---|---|
| Requested channel differs from the authorized channel | Outside approval |
| Immediate result has the expected channel and message timestamp | Reported only until a separate lookup matches both |
| Scheduling response contains a scheduled message ID, channel and post time | Pending |
| Scheduled time passed without an observed post | Unresolved |
| One similar post appears in the same channel near the scheduled time | Candidate only |
| Multiple similar posts appear | Ambiguous |
| Matching cancellation report and plausible post coexist | Conflicting evidence |

The first script illustrates initial triage. The second uses synthetic Unix seconds, cancellation reports and observations. Its sender, text and time comparisons are simulated flags. It never treats a scheduled message ID as a posted message timestamp or promotes a candidate to confirmed delivery. A matching observation alone cannot prove that the scheduling action caused the post or that anyone read it.

See Slack's [scheduling response](https://docs.slack.dev/reference/methods/chat.scheduleMessage/) and [cancellation method](https://docs.slack.dev/reference/methods/chat.deleteScheduledMessage/). This independent example makes no live calls to Zapier or Slack and carries no product endorsement.

<sub>Image from [Zapier on GitHub](https://github.com/zapier). Independent lab work. No endorsement implied.</sub>

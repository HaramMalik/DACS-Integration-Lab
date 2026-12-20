# Reviewing MCP tool results

Can a second reviewer link the observed output to the intended tool call? These 20 independent application profiles use one offline comparison and 11 shared cases. They are synthetic scenarios, not live provider integrations.

The [MCP message rules](https://modelcontextprotocol.io/specification/2025-11-25/basic) and [tool specification](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) inform the request and response shapes. The lab adds a trusted session, scope and expected output. It requires explicit success in the normalized result and compares only the fields shown in the [code](replay.py). It does not authenticate inputs, validate complete wire messages, settle payments or verify downstream effects.

| Product | Review question |
| --- | --- |
| [MCPize](mcpize/) | Can a merchant reconcile a USDC pay-per-call record when two tool calls return the same output? |
| [Lago](lago/) | When an agent reads billing data over MCP, can finance link a disputed usage event to the exact request? |
| [Merge](merge/) | If two linked accounts run the same action, can support reconstruct the right call without sharing the customer payload? |
| [Apideck](apideck/) | When two requests both say execute_tool, can a reviewer tell which underlying action was authorized? |
| [Stacklok](stacklok/) | When ToolHive routes identically named tools to different servers, can an auditor trace which instance answered? |
| [Klavis](klavis/) | If two users call the same helper through Strata, can a reviewer separate their results after a retry? |
| [E2B](e2b/) | If a sandbox restarts and a client reuses a request number, can a reviewer identify which sandbox returned the result? |
| [Upstash](upstash/) | When an agent inspects two Redis databases, can a reviewer identify which one supplied a particular result? |
| [Turso](turso/) | Could an agent accidentally use a staging query result to answer a production request with the same SQL? |
| [PostHog](posthog/) | For an AI-powered MCP tool that incurs spend, how would support trace a charge back to the right project and call? |
| [Grafana](grafana/) | When two dashboards use the same query against different sources, can an agent show which source backed its answer? |
| [Weights & Biases](wandb/) | Can an agent-generated report show which Weave run supplied a result when an evaluation is repeated? |
| [Better Stack](better-stack/) | When an incident spans two services, can an agent show which telemetry source backed the log excerpt it cited? |
| [Sentry](sentry/) | If the same error appears in two projects, can an agent prove which project its issue search actually targeted? |
| [Honeycomb](honeycomb/) | When a team connects a second dataset, can a reviewer trace an agent’s answer back to the correct telemetry query? |
| [Parallel](parallel/) | If two research tasks finish out of order, can an agent show which result belongs to the original brief? |
| [Tavily](tavily/) | When a search leads to extraction, can a reviewer tell whether the cited page produced the actual result? |
| [Browserless](browserless/) | If an agent captures the same page in two browser sessions, which screenshot belongs to the approved run? |
| [SerpApi](serpapi/) | When an agent uses one search tool across engines, can a reviewer identify which engine returned the cited result? |
| [ScrapeGraphAI](scrapegraphai/) | If an agent extracts pricing from several pages, how can a reviewer spot a row attributed to the wrong source? |

Run `python3 Evidence/mcp/replay.py` from the repository root. [Tests](../../tests/test_mcp_profiles.py) · [DACS standard](https://github.com/DACS-Agent-commerce/DACS-Standard)

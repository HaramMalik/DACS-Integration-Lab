# Reviewing MCP results against the intended action

Run `python3 review.py` in this directory. Each profile uses the same ten synthetic cases. Each heading links to an official product source. The review questions and normalized fields are independent lab proposals. The lab made no live provider calls and claims no provider endorsement.

## Scope

Use an independently retained application record of the intended action and a separately captured observation. The lab checks session, request, tool, argument digest label, one context field and expected result digest label. It also requires an explicit normalized success flag. A mismatch calls for review. Missing evidence stays incomplete. A tool error cannot establish success even when HTTP transport succeeded.

The checks model an application input to [DACS session review](https://github.com/DACS-Agent-commerce/DACS-Standard). They do not implement DACS signatures, canonicalization, MCP wire validation, billing or proof of external effects. Digest labels are placeholders. No credentials, real records, or provider calls are involved. An adapter would need to recover trustworthy context independently and normalize the outcome. Some providers may already cover this need.

## Pilot measure

Give a second reviewer a redacted pair with a known discrepancy plus a matching control. Compare identification accuracy and time with the existing workflow. Retain no secrets or raw customer content.

## Rootly

[Rootly product reference](https://mcp.rootly.com/)

For on-call handoff summary, can a reviewer confirm the rotation when two rotations share the same on-call engineer? The handoff profile varies the rotation while holding the result fixed. The scope case expects different-context. The error case expects tool-error even with HTTP 200.

## incidentio

[incident.io product reference](https://incident.io/changelog/remote-mcp-server)

For incident lookup, can a reviewer confirm the credential scope when an agent switches from user OAuth to an API key? The incident profile varies the credential scope while holding the result fixed. The scope case expects different-context. The error case expects tool-error even with HTTP 200.

## Checkly

[Checkly product reference](https://www.checklyhq.com/changelog/checkly-mcp-server/)

For monitoring check, can a reviewer confirm the check ID when two checks return the same status? The monitor profile varies the check ID while holding the result fixed. The scope case expects different-context. The error case expects tool-error even with HTTP 200.

## FireHydrant

[FireHydrant product reference](https://docs.firehydrant.com/docs/mcp-server)

For incident response, can a reviewer confirm the OAuth principal when two responders query the same incident? The response profile varies the OAuth principal while holding the result fixed. The scope case expects different-context. The error case expects tool-error even with HTTP 200.

## Railway

[Railway product reference](https://docs.railway.com/ai/mcp-server)

For service redeploy, can a reviewer confirm the environment when staging and production use the same service name? The redeploy profile varies the environment while holding the result fixed. The scope case expects different-context. The error case expects tool-error even with HTTP 200.

## Buildkite

[Buildkite product reference](https://buildkite.com/docs/apis/mcp-server/tools)

For build lookup, can a reviewer confirm the pipeline when the same build number appears in two pipelines? The build profile varies the pipeline while holding the result fixed. The scope case expects different-context. The error case expects tool-error even with HTTP 200.

## CircleCI

[CircleCI product reference](https://circleci.com/docs/guides/toolkit/using-the-circleci-mcp-server/)

For workflow review, can a reviewer confirm the run ID when a failed workflow is rerun on the same commit? The workflow profile varies the run ID while holding the result fixed. The scope case expects different-context. The error case expects tool-error even with HTTP 200.

## Depot

[Depot product reference](https://depot.dev/blog/depot-mcp)

For build review, can a reviewer confirm the organization when one developer switches between two organizations? The org profile varies the organization while holding the result fixed. The scope case expects different-context. The error case expects tool-error even with HTTP 200.

## Modal

[Modal product reference](https://modal.com/docs/guide/mcp)

For Python execution, can a reviewer confirm the execution ID when two isolated runs print the same output? The execution profile varies the execution ID while holding the result fixed. The scope case expects different-context. The error case expects tool-error even with HTTP 200.

## Coder

[Coder product reference](https://coder.com/docs/mcp-server)

For workspace action, can a reviewer confirm the workspace ID when two workspaces use the same template? The workspace profile varies the workspace ID while holding the result fixed. The scope case expects different-context. The error case expects tool-error even with HTTP 200.

## Daytona

[Daytona product reference](https://www.daytona.io/docs/mcp/)

For sandbox execution, can a reviewer confirm the sandbox ID when a sandbox is replaced and a command returns identical output? The sandbox profile varies the sandbox ID while holding the result fixed. The scope case expects different-context. The error case expects tool-error even with HTTP 200.

## Replicate

[Replicate product reference](https://replicate.com/docs/reference/mcp/)

For model prediction, can a reviewer confirm the prediction ID when a retry produces the same output as the first prediction? The prediction profile varies the prediction ID while holding the result fixed. The scope case expects different-context. The error case expects tool-error even with HTTP 200.

## ElevenLabs

[ElevenLabs product reference](https://elevenlabs.io/docs/reception-ai/integrations/mcp-server)

For receptionist tool call, can a reviewer confirm the server connection when two connected servers expose similarly named tools? The reception profile varies the server connection while holding the result fixed. The scope case expects different-context. The error case expects tool-error even with HTTP 200.

## Agenta

[Agenta product reference](https://agenta.ai/docs/reference/agents/mcp-servers)

For agent tool use, can a reviewer confirm the project connection when an agent configuration is copied to another project? The connection profile varies the project connection while holding the result fixed. The scope case expects different-context. The error case expects tool-error even with HTTP 200.

## LangWatch

[LangWatch product reference](https://langwatch.ai/blog/debug-production-ai-agents-from-your-editor-with-mcp)

For agent debugging, can a reviewer confirm the span ID when a trace contains repeated calls to the same tool? The span profile varies the span ID while holding the result fixed. The scope case expects different-context. The error case expects tool-error even with HTTP 200.

## Scalekit

[Scalekit product reference](https://docs.scalekit.com/agentkit/mcp/overview/)

For Virtual MCP tool call, can a reviewer confirm the user connection when the same agent role runs a tool for two users? The user profile varies the user connection while holding the result fixed. The scope case expects different-context. The error case expects tool-error even with HTTP 200.

## Bright Data

[Bright Data product reference](https://docs.brightdata.com/ai/mcp-server/overview)

For web data retrieval, can a reviewer confirm the tool group when two configurations expose different groups of tools? The group profile varies the tool group while holding the result fixed. The scope case expects different-context. The error case expects tool-error even with HTTP 200.

## Zenrows

[Zenrows product reference](https://www.zenrows.com/blog/ollama-agents-live-web-access-zenrows-mcp)

For web retrieval, can a reviewer confirm the source URL when two product pages return the same price? The web profile varies the source URL while holding the result fixed. The scope case expects different-context. The error case expects tool-error even with HTTP 200.

## ScrapingBee

[ScrapingBee product reference](https://www.scrapingbee.com/documentation/remote-mcp/)

For search-to-page retrieval, can a reviewer confirm the selected URL when two fast_search candidates return identical text through get_page_text? The fetch profile varies the selected URL while holding the result fixed. The scope case expects different-context. The error case expects tool-error even with HTTP 200.

## Steel

[Steel product reference](https://steel.dev/blog/steel-mcp-server)

For browser inspection, can a reviewer confirm the browser session when a fresh session opens the same URL as an earlier one? The browser profile varies the browser session while holding the result fixed. The scope case expects different-context. The error case expects tool-error even with HTTP 200.

## Weaviate

[Weaviate product reference](https://docs.weaviate.io/weaviate/configuration/mcp-server)

For permission handling, can a reviewer confirm the collection when an HTTP 200 response carries isError=true? The error profile varies the collection while holding the result fixed. The scope case expects different-context. The error case expects tool-error even with HTTP 200.

## Comet

[Comet MCP reference](https://www.comet.com/docs/opik/mcp-server/use-cases)

For Opik trace inspection, can a reviewer confirm the parent span when two branches of a trace call the same tool? The lab expects different-context for a swapped parent span. Session here is a caller-side review identifier, independent of any server-side session.

## LangChain

[LangChain MCP reference](https://docs.langchain.com/langsmith/javascript/managed-agents-mcp-endpoint)

For Managed Agent delegation, can a reviewer confirm the caller task ID when two independent calls return identical answers? The lab expects different-context for a swapped caller task ID. Session here is a caller-side review identifier, independent of any server-side session.

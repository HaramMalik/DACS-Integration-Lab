# Reviewing MCP actions after retries

Run `python3 Evidence/mcp-actions/review.py` from the repository root. Each profile uses the same 12 synthetic cases. The product links establish MCP functionality. The review questions are hypotheses for the teams, not reported defects.

## What the checks establish

Compare the caller's intended action with independently captured effect records for one logical call. Repeated observations with one stable effect ID count as consistent. Different IDs warrant review. They do not prove two real changes. Pending or failed outcomes cannot establish completion. A wrong target, action, session, call or effect label is inconsistent. Missing context leaves the review incomplete.

These are normalized application fields, not vendor schemas. The fixture uses a local effect label on both sides. A real adapter would need to derive the observed value independently from an authoritative audit record or readback. An MCP success response alone is insufficient for this comparison. The model assumes a single intended effect and a durable effect identifier distinct from per-attempt request IDs. It checks records in order and returns the first blocking verdict.

This is a proposed input to [DACS session review](https://github.com/DACS-Agent-commerce/DACS-Standard), without live integrations, authorization checks, signatures or conformance claims. To evaluate value, give another reviewer a redacted control and a deliberately mismatched test case. Compare accuracy and time against the current process.

## Linear

[Official MCP reference](https://linear.app/docs/mcp)

Two issues have the same title. Can a reviewer trace an agent’s status change to the intended issue after a retry?

The linear profile compares the issue ID for an issue update. The wrong_scope test changes only that field. The retry cases compare the same effect ID twice with two different IDs.

## Shortcut

[Official MCP reference](https://www.shortcut.com/help/integrations/mcp-server/)

When an agent edits one of two similarly titled Stories in an Epic, which record lets a reviewer verify the right Story changed?

The shortcut profile compares the Story ID for a Story edit. The wrong_scope test changes only that field. The retry cases compare the same effect ID twice with two different IDs.

## ClickUp

[Official MCP reference](https://help.clickup.com/hc/en-us/articles/33335772678423-What-is-ClickUp-MCP)

If two Spaces have a List called Intake, can a reviewer confirm which List received a task routed by an agent?

The clickup profile compares the List ID for a task routing. The wrong_scope test changes only that field. The retry cases compare the same effect ID twice with two different IDs.

## Teamwork

[Official MCP reference](https://www.teamwork.com/blog/mcp-server/)

If two client projects use the same task template, how does a reviewer confirm which project received an agent’s schedule change?

The teamwork profile compares the client project ID for a schedule change. The wrong_scope test changes only that field. The retry cases compare the same effect ID twice with two different IDs.

## Asana

[Official MCP reference](https://developers.asana.com/docs/mcp-tools-reference)

If a client retries a task creation after losing the response, can a reviewer distinguish a second confirmation from a second task in the intended project?

The asana profile compares the project ID for a task creation. The wrong_scope test changes only that field. The retry cases compare the same effect ID twice with two different IDs.

## Fivetran

[Official MCP reference](https://fivetran.com/docs/mcp-server/changelog)

With your MCP server in public preview, how would a reviewer verify which connection an agent changed when two connectors share a source type?

The fivetran profile compares the connection ID for a connection change. The wrong_scope test changes only that field. The retry cases compare the same effect ID twice with two different IDs.

## Cloudinary

[Official MCP reference](https://cloudinary.com/documentation/cloudinary_llm_mcp)

When an agent transforms an asset after its source is replaced, can a reviewer verify which source version the result used?

The cloudinary profile compares the asset version for an asset transformation. The wrong_scope test changes only that field. The retry cases compare the same effect ID twice with two different IDs.

## Mux

[Official MCP reference](https://www.mux.com/docs/integrations/mcp-server)

If an agent retries a video upload after a timeout, can an operator distinguish two receipts for one upload from two separate uploads?

The mux profile compares the upload ID for a video upload. The wrong_scope test changes only that field. The retry cases compare the same effect ID twice with two different IDs.

## Contentful

[Official MCP reference](https://www.contentful.com/developers/docs/tools/mcp-server/)

When staging and production contain the same entry ID, how does a reviewer verify where an agent’s edit actually landed?

The contentful profile compares the environment ID for an entry update. The wrong_scope test changes only that field. The retry cases compare the same effect ID twice with two different IDs.

## Sanity

[Official MCP reference](https://www.sanity.io/docs/ai/mcp-server)

When a document exists in both a preview and a production dataset, can a reviewer verify which copy an agent edited?

The sanity profile compares the dataset ID for a document edit. The wrong_scope test changes only that field. The retry cases compare the same effect ID twice with two different IDs.

## Storyblok

[Official MCP reference](https://new-www.storyblok.com/docs/tooling/mcp-server)

When two spaces share a story slug, which evidence lets a reviewer confirm where the agent’s change landed?

The storyblok profile compares the space ID for a content change. The wrong_scope test changes only that field. The retry cases compare the same effect ID twice with two different IDs.

## LaunchDarkly

[Official MCP reference](https://launchdarkly.com/docs/home/getting-started/mcp)

If a release agent updates a flag shared by staging and production, can an operator verify the target environment from a separate audit record?

The launchdarkly profile compares the environment ID for a flag change. The wrong_scope test changes only that field. The retry cases compare the same effect ID twice with two different IDs.

## Flagsmith

[Official MCP reference](https://www.flagsmith.com/mcp-server)

When two projects use the same flag name, can a reviewer tie an agent’s change to the intended project after a retry?

The flagsmith profile compares the project ID for a flag update. The wrong_scope test changes only that field. The retry cases compare the same effect ID twice with two different IDs.

## Unleash

[Official MCP reference](https://docs.getunleash.io/integrate/mcp)

If a flag has several rollout strategies, how does a reviewer check which strategy an agent changed after a release retry?

The unleash profile compares the strategy ID for a flag rollout. The wrong_scope test changes only that field. The retry cases compare the same effect ID twice with two different IDs.

## Statsig

[Official MCP reference](https://docs.statsig.com/integrations/mcp/overview)

If a scheduled CI job retries a gate update, can a reviewer distinguish a repeated acknowledgment from a second recorded change?

The statsig profile compares the gate ID for a gate update. The wrong_scope test changes only that field. The retry cases compare the same effect ID twice with two different IDs.

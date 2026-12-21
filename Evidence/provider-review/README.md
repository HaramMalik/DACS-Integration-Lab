# What can a second reviewer verify after export?

This offline test models a handoff between an application and a reviewer. Run `node Evidence/provider-review/compare.mjs` from the repository root with Node 24. No packages, credentials, network access or live accounts are needed.

The [comparison](compare.mjs) uses invented values in selected portions of public schemas. Both paths see the same intent and observation. One compares the fields. The other also checks the expected job, agreement reference, provider and an application signature over the export. Each run generates a temporary Ed25519 key pair. The reviewer's trusted key is separate from the record. This is a local lab envelope over exact JSON bytes. The [verified DACS fixture](../../fixtures/lifecycle.json) supplies the job ID and agreement hash only. Its signers never signed or authorized these examples.

## Results

| Scenario per provider | Fields alone | Signed review |
|---|---|---|
| Original matching record | Pass | Pass |
| Wrong context, missing evidence, unsuccessful outcome, extra provider-specific check (four cases) | Hold | Hold |
| Matching pair edited after export, original signature retained | Pass | Hold |
| Same edit made before trusted signing | Pass | Pass |
| Correct fields signed for another job | Pass | Hold |
| Correct fields signed by an untrusted key | Pass | Hold |

Nine comparisons per provider plus two legacy MCP checks. Hold means investigate. It never authorizes a retry. In the post-export edit case the signature detected all three changes. An independent signed archive could offer the same protection. No provider product was benchmarked. No latency, savings, production defect or provider endorsement is inferred. A signature cannot establish that the initial inputs were true. This example does not address freshness, signing-key compromise or replay of an unchanged signed record.

## Shippo

[Tracking webhooks](https://docs.goshippo.com/tracking/webhooks) and [metadata rules](https://docs.goshippo.com/tracking/webhook-metadata). A Shippo-purchased label with a stored transaction-to-parcel mapping is the selected case. Check carrier, tracking number, transaction, local shipment, event identity presence and delivery status. A different mapped transaction fails. Missing transaction evidence is held for this path. The test assumes no automatic inheritance of transaction metadata. In the edited export the parcel in both the local mapping and the intended shipment changes, leaving the delivery event untouched.

**Evaluation question** — Can a reviewer outside the shipping system detect a later change to the parcel mapping using only the current export?

## Reloadly

[Airtime API](https://docs.reloadly.com/airtime/Top-ups). The example starts after lookup by customIdentifier. It assumes a complete, filtered collection, normalized phone strings and an independently retrieved status response. Require one report row, matching reference, transaction ID and recipient, and successful status on both levels of the status response. Ambiguous results stay unresolved. The edit changes the recipient throughout the export. All identifiers are fictional. No top-up, retry, real phone number or idempotency guarantee is involved.

**Evaluation question** — Can a reconciliation reviewer detect a changed recipient across an exported timeout recovery record without reopening an account?

## ElevenLabs

[Conversation details](https://elevenlabs.io/docs/api-reference/conversations/get). Match request ID and tool name across a call and its result, require the intended tool_details.mcp_server_id, check execution and error flags, and cross-check tool IDs when present. A result linked to a different request fails. Changing the intended server, recorded server and result tool ID together preserves field consistency. Two extra assertions cover a missing legacy tool ID with a known server and insufficient evidence from service_id alone. No claim about live WebSocket equivalence or output correctness.

**Evaluation question** — Can a second reviewer detect a rewritten server assignment in a copied transcript?

## Next measurement

Compare the current export including any existing integrity controls with the same export plus this application check. Use a consenting team's redacted sandbox data, an independently trusted reviewer key and a known job reference. Blind the reviewer to unchanged and edited cases. Record false accepts, false holds and time to resolve. If existing controls give equal results at equal or lower effort, this test supplies no incremental adoption case.

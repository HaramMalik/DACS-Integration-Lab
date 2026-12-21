# Two event-time attestations for one XNFT

On December 21, 2026, the lab observed the public address associated with token 3 in the completed Blindside draw. Both lab events were new read-only checks. Neither was an actual XDrop registration or claim. No wallet was authenticated, no transaction was signed by a participant and no funds moved.

| Lab event | InsumerAPI ID | Signed at UTC | Ethereum block | Collection check | Token 3 owner |
| --- | --- | --- | ---: | --- | --- |
| Registration | ATST-E93514716C8394D2 | 16:56:41.007 | 26680097 | Pass | Match |
| Claim | ATST-CE82505BB11998E2 | 16:57:17.832 | 26680100 | Pass | Match |

The example applies a lab policy requiring the same wallet to hold this token at both events. Each event requires a fresh signed collection result and a separate ERC-721 ownerOf(3) read at its signed block. The two historical owner reads were repeated via dRPC and matched. Block hashes and owner results are RPC observations. InsumerAPI signs the collection result. The claim references a digest of the complete registration observation. An ephemeral Ed25519 lab key signs both together.

At capture, both signed JWTs were checked against the requested wallet and the two raw attestations were verified separately. No bearer tokens are stored. Public replay verifies the raw ES256 and ML-DSA-65 signatures with pinned keys and the lab signature. Only the lab record preserves the wallet association for offline replay.

Each event is evaluated at its own recorded acceptance time with a 30-minute exclusive expiry and a 120-second lab limit on block age. Historical replay cannot authorize a later claim. The lab requires a later block for the second observation and checks that the same attestation cannot substitute for a new one. Production would also require operator policy, participant authentication, selection and lock checks, a durable redemption record and settlement controls.

## Reproduce

From Evidence/xdrop with Node 24.12+ and curl, run the following commands separately.

- `node dual.mjs` verifies the pinned record offline and runs 13 rejection tests plus expiry boundary checks.
- `node dual.mjs --chain` also reads both historical blocks and token owners via dRPC.
- `node dual.mjs --capture > new-observation.json` requests two new hosted checks using the same public wallet. It writes a new lab record only if both events pass. The offline verifier stays pinned to the original lab key. A fresh run may fail if ownership, key availability or service conditions change.

See [historical checks](HISTORY.md) for the separate December 17–19 campaign observations. The December 21 signatures do not certify any earlier state.

# DACS observe-only run against Mudwater

On 2026-12-23 at 07:20:15 UTC, InsumerAPI returned `ATST-7A280FA0AD58B557` (PASS) for the public Mudwater claimant's MAYC collection ownership at Ethereum block **26691564**. The Lab verified the issuer signatures and both wallet-bound JWT signatures in memory. An independent Ethereum archive query at the signed block returned a collection balance of one and matched the same wallet as the owner of token **#8056**.

The Lab signed an observe-only DACS application reference that links the current check to the [independent historical claim and reward replay](./README.md). The historical claim was at block **26690522**, approximately 3.5 hours earlier. It burned two entitlement units, and the matched Solana delivery created two packs. The live check is a new observation, **not a claim-time attestation**, and the Lab record neither authorized nor executed a claim or a reward. No operator account, integration or on-chain DACS anchoring was used.

## Replay

Run `node Evidence/mudwater-public-claim/replay.mjs` from the repository root with Node 24.12+ (tested on 24.24.0). It checks the historical capture against the pinned issuer public keys, the separate NFT check recorded by the Lab, and the Lab signature linking the live and historical records. It rejects a changed verdict, token ID or reward destination, a backdated or expired observation, and a reference changed to authorize settlement.

The retained fixture contains no bearer tokens. The raw issuer signatures cover the verdict, result and attestation time, but do not independently bind the wallet; subject binding was checked against the JWTs at capture, and the Lab signature records that association. The replay checks freshness **at observation time**, not whether the capture can be reused today. See the [official issuer keys](https://api.insumermodel.com/.well-known/jwks.json) and [InsumerAPI documentation](https://insumermodel.com/developers/). For current state, a new call is required.

This is the public read-only demonstration. To prove an application used a fresh check **at acceptance**, repeat the sequence within one claim that the operator controls and capture their actual decision alongside its reward. An observer's later attestation cannot substitute for that step.

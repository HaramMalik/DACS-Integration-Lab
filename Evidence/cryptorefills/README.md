# Cryptorefills merchant receipt interoperability — independent lab reference

45 offline tests passed, covering published SB-3 vectors and illustrative merchant receipt checks. These tests do not establish live payment or provider adoption. [Test results](local-test.txt)

| Merchant artifact | Lab check | Boundary |
|---|---|---|
| Intent/cart, order, merchant | Exact comparison of independently supplied expected IDs and digests | Not an AP2 mandate signature validator |
| Signed receipt | ES256 compact JWS, pinned merchant-specific test keyring, restricted header | Synthetic key; no live JWKS or key-history policy |
| Payment event | Chain, asset contract, decimals, minor units, payer, payee, tx hash, log, block hash; compare independently supplied ledger record | No RPC or actual chain/payee/finality proof |
| x402 authorization | DACS byte-exact nonce derivation, compare supplied observed nonce; refuse ambiguous retries | No actual authorization, facilitator submission, EOA/ERC-1271 verification, anchor recovery or retry execution |
| Delivery | Type/status and expected artifact digest; gift card reveal != consumption, eSIM profile generation != activation | No raw gift codes, private delivery payloads, or supplier verification |
| Reversals | Current supplied ledger status can override prior success; signature remains historically valid | No real reorg monitor or corrected-receipt feed |
| Event reuse | In-memory first-seen per-event protection and same-session replay | Not full SB-2 order/tie-break aggregation, durable/shared index or distributed concurrency |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

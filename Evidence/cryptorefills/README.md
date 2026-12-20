<a href="https://github.com/Cryptorefills"><img align="right" src="https://avatars.githubusercontent.com/u/94855573?v=4" width="72" alt="Cryptorefills GitHub profile"></a>

# Cryptorefills merchant receipt interoperability — independent lab reference

**Scope:** DACS-4 SB-3 EIP-3009 session nonce derivation and an illustrative merchant receipt verifier, informed by Cryptorefills' public merchant playbooks. Independent, non-normative, offline fixture testing. Not commissioned by Cryptorefills; not an assertion about the security or implementation status of their production services.

## Source evidence (pinned)

- [Cryptorefills gift-card example](https://github.com/Cryptorefills/agentic-commerce/blob/a5c7c9968aa663c547e1793ed2e81104711b2381/examples/agent-buys-giftcard/demo.ts) — mock checkout, random mock nonce, sentinel receipt signature, category-specific delivery envelope. The example explicitly excludes real checkout.
- [Receipt playbook](https://github.com/Cryptorefills/agentic-commerce/blob/a5c7c9968aa663c547e1793ed2e81104711b2381/merchant-playbooks/receipts-and-proof-of-purchase.md) — ES256 compact JWS, trusted key history, settlement and delivery references; corrected receipts after reorg.
- [Settlement reconciliation](https://github.com/Cryptorefills/agentic-commerce/blob/a5c7c9968aa663c547e1793ed2e81104711b2381/merchant-playbooks/multi-chain-settlement-reconciliation.md) — event-level identity, exact units, finality, compensation.
- [DACS-4 §9.5.8](https://github.com/DACS-Agent-commerce/DACS-Standard/blob/4bb9e48a1095ab32c06c25b7c0b52018d3ce4091/spec/DACS-4-SETTLE.md) — session/phase payment binding, uniqueness and retry rules.
- [DACS-5](https://github.com/DACS-Agent-commerce/DACS-Standard/blob/4bb9e48a1095ab32c06c25b7c0b52018d3ce4091/spec/DACS-5-VERIFY.md) — eventual portable session evidence; no conformant bundle produced here.
- [DACS SB-3 test vectors](https://github.com/DACS-Agent-commerce/DACS-Standard/blob/4bb9e48a1095ab32c06c25b7c0b52018d3ce4091/conformance/vectors/security/sb3-eip3009-nonce-v0.1.json) — vendored unchanged, MIT license in LICENSE-upstream-vectors.

## Run

Node.js 24, no dependencies, credentials, transactions or network calls.

    node --test Evidence/cryptorefills/verify.test.mjs

Local result: 45/45 tests passed on Node v24.24.0, including all 14 upstream SB-3 vectors (derivation, comparison and pure retry-policy branches; not end-to-end transaction validation). See local-test.txt. Independently fetched and ran the pinned merchant gift-card demo in its explicitly offline mock mode across gift cards, mobile top-ups and eSIMs; all completed. To repeat, obtain that exact source file from the link above, save as demo.ts in a temporary directory and run:

    MOCK_MODE=true node demo.ts --category=gift_card
    MOCK_MODE=true node demo.ts --category=mobile_topup
    MOCK_MODE=true node demo.ts --category=esim

The upstream example is separate from the lab test suite. No merchant code or transaction data is bundled here.

## Integration seam and verdicts

| Merchant artifact | Lab check | Boundary |
|---|---|---|
| Intent/cart, order, merchant | Exact comparison of independently supplied expected IDs and digests | Not an AP2 mandate signature validator |
| Signed receipt | ES256 compact JWS, pinned merchant-specific test keyring, restricted header | Synthetic key; no live JWKS or key-history policy |
| Payment event | Chain, asset contract, decimals, minor units, payer, payee, tx hash, log, block hash; compare independently supplied ledger record | No RPC or actual chain/payee/finality proof |
| x402 authorization | DACS byte-exact nonce derivation, compare supplied observed nonce; refuse ambiguous retries | No actual authorization, facilitator submission, EOA/ERC-1271 verification, anchor recovery or retry execution |
| Delivery | Type/status and expected artifact digest; gift card reveal != consumption, eSIM profile generation != activation | No raw gift codes, private delivery payloads, or supplier verification |
| Reversals | Current supplied ledger status can override prior success; signature remains historically valid | No real reorg monitor or corrected-receipt feed |
| Event reuse | In-memory first-seen per-event protection and same-session replay | Not full SB-2 order/tie-break aggregation, durable/shared index or distributed concurrency |

The receipt uses a deliberately small lab profile, not the merchant's actual receipt wire format. The test fixture signs an original synthetic receipt with a generated P-256 key and independently supplies the expected order and ledger snapshot. 'verified' means consistent with those trusted inputs, not real settlement, delivery, DACS conformance or legal proof. Missing nonce or pending ledger is indeterminate. A present mismatching nonce is rejected; the lab does not implement DACS' weaker unbound fallback posture. Production needs independently acquired, authenticated chain/ledger snapshots and order/delivery inputs, and independently configured merchant key identity and lifecycle. Strict schema parsing (including duplicate JSON keys), key validity/revocation, persistent concurrency-safe indexing, authentic source adapters, private delivery storage and a conformant session artifact are future integration requirements. No claim of production readiness, certification, live Demos anchoring or merchant endorsement.

## Proposed qualification

If cross-agent portable, independently replayable receipts are an active requirement, compare this seam with one synthetic or sandbox ES256 receipt and a corresponding redacted settlement/delivery record, then evaluate the DACS session evidence interface. Keep merchant settlement, supplier and receipt services authoritative. Do not share customer identifiers, gift-card codes, activation codes, payment secrets or private keys.

<sub>Image from [Cryptorefills on GitHub](https://github.com/Cryptorefills). Independent lab work. No endorsement implied.</sub>

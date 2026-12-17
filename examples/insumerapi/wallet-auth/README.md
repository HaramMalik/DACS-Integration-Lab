# InsumerAPI wallet-authenticated order reference

Experimental application-level reference, not a normative DACS receipt, certification, settlement or production deployment.

## Reproduce
Use Node.js 24 with ML-DSA support. From this directory:
```sh
npm install --ignore-scripts --no-audit --no-fund
npm test
node live-smoke.mjs
```
The default probe uses a disposable agent wallet and a native Ethereum balance threshold of 1. It expects a refusal, verifies both JWTs and raw signatures against the pinned issuer keys, checks wallet and condition binding and freshness, signs an application order envelope and replays private evidence from disk. The hosted MCP endpoint has shared usage limits.

## Evidence
- Successful refusal, including private disk replay: https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50097374671 (overall run failed on the separate acceptance probe).
- Existing regression checks: https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50097374344
- Condition mismatch rejection: https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50096980825

## Acceptance boundary
The zero threshold probe returned an issuer validation error. The explicit lt probe returned signed gte evidence and was rejected. No genuine acceptance is claimed for this wallet-authenticated reference. Do not weaken condition matching to force acceptance.

## Retention and trust
evidence-store.mjs writes a private file exclusively with mode 0600. CI uses a temporary directory and deletes it after replay. Operational callers must choose a private durable directory, retain a trusted application verification key and independently trusted issuer key snapshot, and protect bearer JWTs. Never commit raw evidence. Historical replay is not fresh authorization. Production requires durable atomic nonce consumption, key rotation, access control, encrypted storage and retention policy. No transaction is submitted.

## Acceptance criteria
Wallet control, genuine execution-time condition verification and signed order evidence with offline replay are demonstrated for refusal. A genuine acceptance path, operational durable retention and production readiness are not established.

## Configured acceptance and durable retention
The acceptance probe now uses the same positive native balance condition as refusal, with a dedicated eligible agent wallet. Run locally with INSUMER_ACCEPT_WALLET_KEY injected by a private secret manager; never paste or commit it. No transaction is performed. Confirm the issuer's threshold units before selecting the wallet. For persistent evidence set DACS_PRIVATE_EVIDENCE_FILE to a new file in a private directory outside the repository and DACS_APP_SIGNING_KEY_FILE to a protected Ed25519 PEM private key. Retain its public key independently for replay. These configured paths have not yet passed live operational validation. CI must not expose wallet credentials or upload bearer evidence.

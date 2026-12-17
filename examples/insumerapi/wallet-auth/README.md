# InsumerAPI wallet-authenticated order reference

Application-level reference integration, not a normative DACS receipt, certification, settlement or production deployment.

## Verified scope

- EIP-191 wallet challenge, audience, nonce, order and intent binding.
- Genuine execution-time InsumerAPI MCP request.
- ES256 and ML-DSA-65 JWT and raw attestation signature verification using pinned issuer keys.
- Signed wallet subject, exact evaluated condition, counts and freshness checks.
- Ed25519 application order envelope, private evidence storage and offline replay.

## Reproduce

Use Node.js 24 with ML-DSA support. From this directory:

```sh
npm install --ignore-scripts --no-audit --no-fund
npm test
node live-smoke.mjs
node live-smoke.mjs --accept
```

The default scenario checks a disposable wallet against a 1 ETH minimum balance and expects refusal. Acceptance checks the same kind of disposable wallet for account_code with expect none on Ethereum, as documented by the issuer. Both are demonstration policies, not commercial payment authorization. No funding or transaction is required. The hosted MCP endpoint has shared usage limits.

## Pinned verified implementation

Commit: eec759162eb6b498e0c2053a5309d840bda89142

- Acceptance: ATST-DF81B681939971EF — https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50101695235/job/154474743517
- Refusal and configured retention: ATST-787C6EE39D1E78A9 — https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50101695235/job/154474744038
- DACS regression: https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50101695219
- 12 unit tests passed; each live scenario additionally exercises four subject, two policy and three order tamper rejection assertions, plus duplicate storage rejection.
- Official schema discovery: https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50099461445

Earlier zero-threshold and less-than balance probes were rejected; exact condition matching was not weakened. The documented account_code condition resolves the acceptance demonstration.

## Acceptance criteria

1. Wallet proof must match the signed audience, nonce, order and exact condition intent; wrong signer, expired and reused challenges are rejected.
2. A fresh issuer response must bind the authenticated wallet in both JWTs and match the requested condition. Both JWT and raw attestation signatures must verify; altered subject, condition, signature or stale evidence is rejected.
3. Genuine met and unmet conditions must produce distinct acceptance and valid refusal outcomes. Invalid evidence throws rather than authorizing.
4. The application-signed order envelope and complete issuer response must replay offline with independently trusted application and issuer keys. Cross-order and modified evidence must fail.
5. Retained records must contain the complete JWKS, full key-binding document and saved Base transaction, block and receipt evidence. Both binding signatures, content address, key correspondence and saved anchor evidence must verify; altered content address or anchor calldata must fail.
6. Private file creation must be exclusive with mode 0600; configured retention must survive producer exit. No bearer JWT or private signing key is published.
7. Both live scenarios and existing DACS regression CI must pass.

These are lab-defined acceptance criteria, not issuer certification.

## Private retention

Set DACS_PRIVATE_EVIDENCE_FILE to a new file in a private directory outside the repository and DACS_APP_SIGNING_KEY_FILE to a protected Ed25519 PEM private key. Retain the application public key and trusted issuer key snapshot independently. evidence-store.mjs exposes replayEvidence for offline historical verification. Each record includes the full key-binding document and saved Base RPC evidence, verified again during replay. Saved RPC evidence is not a fresh chain query. Files are exclusively created with mode 0600. CI verified configured retention survives producer exit, then deletes private evidence and keys. Raw bearer JWTs are not published. Historical replay is not current authorization.

## Current review branch

The earlier pinned live EOA evidence above remains historical. The corrective branch adds deployed ERC-1271 validation at a fresh numbered block, an issuance-height lower bound, canonical block-hash retention, later finality confirmation, and condition-chain binding. PostgreSQL-backed contract challenge consumption rejects concurrent nonce reuse and restart replay. Contract order replay is historical, not current authorization.

Native balance Merkle verification compares wei against whole ETH thresholds scaled by 10^18. Absent-account proofs accept zero or canonical empty hashes. Proof verification relies on trusted finalized headers; provider agreement is not a light client.

Review commit: c04e474593081339a4a870617ddaf0223f318800
- Contract wallet CI: https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50161385445
- Regression CI: https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50161385423

## Limits

The contract-wallet CI uses an isolated EVM and synthetic issuer, not live Ethereum or live InsumerAPI contract-wallet acceptance. The combined contract-order fixture uses PostgreSQL transactional attestation consumption, including duplicate rejection across store instances. The native ETH request transport is exercised with a synthetic issuer; a genuine live contract-wallet run is not claimed. Automated production finality monitoring, encrypted retention, issuer key rotation and operational access controls remain outside the verified scope. No certification, formal partnership or commercial adoption is claimed.


### Finishing review verification
The [pinned finishing implementation](https://github.com/HaramMalik/DACS-Integration-Lab/tree/8e76bdf22de80df22965ce347bdbfa8597e8eecd/examples/insumerapi/wallet-auth) passed [contract/Merkle CI](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50163106217) and [DACS regression CI](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50163106088). Coverage includes simulated delayed finality and continuous synthetic issuer transport through signed refusal, historical replay and PostgreSQL duplicate rejection. Genuine mainnet contract-wallet issuer execution remains outside verified scope.

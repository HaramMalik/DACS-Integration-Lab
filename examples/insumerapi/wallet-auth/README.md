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

## Limits

Production deployment, long-term operational retention, durable atomic nonce consumption, encrypted storage, issuer key rotation and operational access controls are outside this reference. Issuer signatures are verified against pinned keys; this example does not independently re-query chain state. No certification, formal partnership or commercial adoption is claimed.

## Review hardening (verified at 6973e88)
The live policy allows 60 seconds of issuer/verifier clock skew on issuance, block freshness and authentication comparison, while keeping expiry strict and the signed issuance window unchanged. The nominal freshness limit remains 120 seconds (180 seconds including tolerance). Intent hashing sorts object keys recursively. EIP-191 recovery supports EOAs only; ERC-1271 contract-wallet validation is not implemented. A shared in-memory attestation consumption store rejects duplicate IDs at order signing; production requires durable atomic consumption across processes. Historical replay does not consume IDs. Merkle state-proof verification is not yet implemented.

Hardening evidence: https://github.com/HaramMalik/DACS-Integration-Lab/tree/6973e882347bb3a33d036e412c6ce46544693d05/examples/insumerapi/wallet-auth
Integration CI: https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50131497726
Regression CI: https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50131497903
Live acceptance ATST-3178AD46E2A25BBB; live refusal ATST-8B0BF57A11C0E2F5. The optional Merkle proof extension requires a trusted finalized Ethereum header, account inclusion/absence proof validation and private handling of raw balance data; it is not claimed by this release.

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

Commit: 95c12d47cd9377b737e34dc645cf3d86a6e83f30

- Acceptance: ATST-9D5C54A7E2EA711E — https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50100061979/job/154469002484
- Refusal and configured retention: ATST-79AC917208A5A5E7 — https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50100061979/job/154469001697
- DACS regression: https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50100061981
- 12 unit tests passed; each live scenario additionally exercises four subject, two policy and three order tamper rejection assertions, plus duplicate storage rejection.
- Official schema discovery: https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50099461445

Earlier zero-threshold and less-than balance probes were rejected; exact condition matching was not weakened. The documented account_code condition resolves the acceptance demonstration.

## Private retention

Set DACS_PRIVATE_EVIDENCE_FILE to a new file in a private directory outside the repository and DACS_APP_SIGNING_KEY_FILE to a protected Ed25519 PEM private key. Retain the application public key and trusted issuer key snapshot independently. evidence-store.mjs exposes replayEvidence for offline historical verification. Files are exclusively created with mode 0600. CI verified configured retention survives producer exit, then deletes private evidence and keys. Raw bearer JWTs are not published. Historical replay is not current authorization.

## Limits

Production deployment, long-term operational retention, durable atomic nonce consumption, encrypted storage, issuer key rotation and operational access controls are outside this reference. Issuer signatures are verified against pinned keys; this example does not independently re-query chain state. No certification, formal partnership or commercial adoption is claimed.

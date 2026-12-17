# Proposed Demos technical evaluation

Status: proposal for internal review, not an approved deployment or commercial agreement.

## Use case
Evaluate InsumerAPI as an external wallet-state eligibility provider for DACS agent-commerce orders. Keep wallet control, issuer claims, application policy and settlement authorization separate.

## Architecture
Agent signs an order-bound challenge; application verifies wallet control and canonical intent; issuer evaluates Ethereum native balance or account-code condition; application verifies both JWT companions and signed attestation, freshness and condition integrity; application consumes attestation ID and records signed order evidence. Optional Merkle evidence is checked against an independently trusted finalized Ethereum header after the live decision, not used to extend live eligibility. Refusal or invalid evidence must not authorize execution.

## Acceptance gates
- Genuine acceptance and refusal, issuer signatures and wallet binding verified.
- Wrong wallet, modified condition, stale evidence and reused attestation rejected.
- Historical replay reproduces recorded decision without authorizing new execution.
- Optional Merkle mode: genuine account proof, wrong root rejection, private raw balance retention; no claim until both CI jobs pass.
- Before production: durable atomic consumption, approved trust roots and RPC, secret management, retention controls, rate-limit and outage behavior, integration tests against Demos execution boundary.
- Demos team approval and named owner before deployment; no implied partner certification.

## Evidence
Four-point hardening: https://github.com/HaramMalik/DACS-Integration-Lab/tree/6973e882347bb3a33d036e412c6ce46544693d05/examples/insumerapi/wallet-auth
Integration: https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50131497726
Regression: https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50131497903
Optional Merkle CI (pending at time of writing): https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50132647922

## Access
Use hosted shared MCP for reference evaluation within its limits. Paid x402 or wallet-funded key access requires separate budget and approval. No purchase, production integration, or formal agreement is implied.

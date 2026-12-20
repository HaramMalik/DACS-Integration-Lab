<a href="https://github.com/insumerapi"><img align="right" src="https://avatars.githubusercontent.com/u/333875889?v=4" width="72" alt="InsumerAPI GitHub profile"></a>

# InsumerAPI — genuine signed wallet-condition evidence for an application order

This is an application-level prototype for a DACS evidence reference, using two real issuer responses acquired from InsumerAPI's hosted MCP server on 2026-12-17. It adds no normative DACS schema fields and performs no real transaction or settlement.

## Reproduce

Node.js 24.24.0 or later in the 24 release series, with built-in ML-DSA-65.

```sh
node Evidence/insumerapi/live/replay.mjs
node Evidence/insumerapi/live/replay.mjs | diff -u Evidence/insumerapi/live/results.txt -
node Evidence/insumerapi/live/replay.mjs --live-now
```

The default runs deterministic evaluation at the locally constructed order time, checks historical replay separately, and exercises 17 negative cases. The wall-clock option reports rejection once freshness or expiry is exceeded. The original 78-case historical and live policy regression is unchanged.

## Genuine issuer data

The same condition is applied to two public demonstration addresses on Ethereum (chain 1), requiring at least one native ETH. The acceptance address is the public WETH contract, and the refusal address is a deterministic demonstration address with no assertion of control. No private wallet or customer balance is exposed, and no wallet ownership is established.

| Case | Issuer attestation ID | Issuer result | Application's condition decision |
|---|---|---|---|
| [Acceptance](accept.json) | ATST-33C3C62B5555FAD6 | true | accept-condition |
| [Refusal](refuse.json) | ATST-6675785E685C3673 | false | refuse-condition |

A valid negative attestation is evidence of refusal, distinct from invalid evidence. Both attestations pass the six independent checks when evaluated within the original validity and freshness window. A first local wall-clock run also succeeded while fresh (see [observed output](live-observed.txt); this earlier run preceded the demo application-order signature). This is an observed local log, not an externally timestamped proof. The later deterministic run covers the signed application order.

## Key binding and independent anchor comparison

Archive [complete JWKS](jwks.json) and [full key binding](key-binding.json), as recommended in sections 4.2 and 14.3 of the [issuer specification](https://insumermodel.com/state-attestation-spec/). Sources: https://api.insumermodel.com/v1/jwks and https://insumermodel.com/.well-known/pq-key-binding.json. The replay checks both binding signatures, the SHA-256 statement content address, key correspondence, document digest, and transaction calldata against the archived Base node response. It checks block identity, timestamp, membership and successful receipt against the independently retrieved Base RPC data.

Base mainnet RPC https://mainnet.base.org was queried on 2026-12-17 for receipt, transaction and block. Source transaction: https://basescan.org/tx/0x30a10ccd49547c4bd9ebb47adce5d3470e4760ab456753d743597ebce6a455e6. [Transaction](base-tx.json), [receipt](base-receipt.json) and [block excerpt](base-block.json) are retained. A reviewer can independently re-query the node. This is an RPC-based comparison, not a trustless inclusion proof or Demos anchor.

## Application order association

The lab binds the issuer, attestation ID, signing key, digest, deadline, condition hash, requested subject and evaluation time into a distinct application-level order reference, signed with a disposable Ed25519 test key. The private key is not published. [Demo public key](demo-order-key.json), [acceptance order](accept-order.json), [refusal order](refuse-order.json). The expected application order ID is independently supplied to the replay. An altered order or cross-order substitution fails. This is a local prototype of authenticating an order reference; identity trust in a real application must be established separately.

Both original responses also included ES256 and ML-DSA-65 JWTs, verified locally together with the raw attestation, full claim-set equality, issuer, subject, condition, and timestamps. JWT bearer artifacts were deliberately retained locally and omitted from the public fixtures. The public raw signature does not cryptographically identify the requested wallet, so the public replay demonstrates condition evidence and reference binding, not subject authentication or payment approval. A real relying party should require subject binding, authenticate its order independently and use its own clock. The local-only optional `--local-jwt` test expects the original complete responses beside the live directory (accept-full.json and refuse-full.json).

The demo references are local test artifacts, not issuer-signed DACS receipts. This replay is v2-only, uses the canonical JSON subset in these records, does not verify chain-state Merkle proofs or claim full DACS conformance, certification, partner adoption, production authorization, or a settlement.

## Acquisition

MCP endpoint https://api.insumermodel.com/mcp, method tools/call, name insumer_attest. See [acceptance request parameters](accept-request.json) and [refusal request parameters](refuse-request.json). This was a shared-allowance hosted request without an API key or charges to the caller, according to issuer metadata. The raw signed attestation and signatures are preserved exactly as values; public fixture excludes the JWT siblings. No further live calls are required for deterministic verification.

<sub>Image from [InsumerAPI on GitHub](https://github.com/insumerapi). Independent lab work. No endorsement implied.</sub>

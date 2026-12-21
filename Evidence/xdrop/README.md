# XDrop × InsumerAPI | Read-only field test

On 21 December 2026 we checked whether a current Ethereum NFT holding can establish that a specific entry was selected in [XDrop's completed Blindside campaign](https://xdrop.cruxdecussata.com/campaigns/blindside-blind-a8f6ba).

**12 of 72 wallets had both selected and unselected entries.** The published proof reproduced 123 token decisions, including 30 selected entries across 28 wallets. A holding alone cannot distinguish those entries. For a future claim, carry the campaign, snapshot, collection and token ID through the order and receipt. Check the token's selection separately from current ownership, wallet authentication and prior redemption. The campaign operator must define transfer and cutoff rules.

## Observations

At Ethereum block 26679792, the address in the public entry for token 3 was its owner and passed the collection holding check. The WETH contract address served as a negative control. Two historical RPC reads via PublicNode and dRPC agreed on the header, owner and both balance predicates. The signed condition is collection balance greater than zero. It does not identify token 3. No participant signed in or initiated an order.

| UTC on Dec 21 | Block | InsumerAPI ID | Result |
|---|---|---|---|
|15:55:37|0x19719f0|ATST-15300143BE0434DF|true|
|15:55:43|0x19719f0|ATST-247C70A642179C1A|false|
|15:59:06|0x1971a01|ATST-ED33CB9085148F1F|true|
|15:59:12|0x1971a01|ATST-64A99C5485280CA3|false|

The first pair is archived. The second pair was a fresh CLI smoke test, with only IDs and results recorded. These are lab requests against the hosted MCP service. They provide no estimate of customer traffic.

## Reproduction

From Evidence/xdrop with Node 24.12+ and curl, run the offline check followed by optional public data checks. Python 3.10+ is required for chain.py.

```sh
node replay.mjs
curl -fsS https://xdrop.cruxdecussata.com/api/campaigns/blindside-blind-a8f6ba/draw-proof -o /tmp/xdrop-proof.json
node replay.mjs /tmp/xdrop-proof.json
python3 chain.py
python3 chain.py https://eth.drpc.org
```

The draw replay checks the seed commitment, sorted snapshot, unique token IDs, each digest and each winner flag. It rejects a flipped flag. It cannot establish when the commitment first appeared or whether the snapshot included every eligible participant.

To request two new attestations using the hosted allowance, run `node live.mjs --run` after the offline check. This sends two public addresses to InsumerAPI. Results can change. The script checks both JWT signatures, issuer, requested subject, timestamps, IDs, result agreement, condition hash and both raw signatures. It fails on key changes. Compare keys with the [issuer JWKS](https://api.insumermodel.com/.well-known/jwks.json) before relying on the capture.

## Trust and scope

Offline CI verifies ES256 and ML-DSA-65 signatures against captured public keys, recorded-time bounds and two Ed25519 lab references. It rejects swapped references, changed verdicts and expired evaluations for each case. Bearer JWTs are omitted. The raw issuer signatures cover ID, verdict, results and attestation time. Wallet binding was checked during capture and cannot be independently recovered from those raw signatures. An ephemeral lab key links the addresses, snapshot and captured evidence to observe-only references. It confers no merchant or wallet authority.

This independent Integration Lab run made no changes to XDrop. It establishes neither historical ownership at the campaign cutoff nor a production deployment, payout, authenticated claim or Demos adoption.

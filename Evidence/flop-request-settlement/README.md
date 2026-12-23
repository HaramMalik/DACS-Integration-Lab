# FLOP request-to-settlement: DACS Integration Lab evidence

**Result: 6/6 checks passed on the published-record replay.** The two public FLOP Devnet records name the same compute channel. That does not prove the individual inference request was charged or that the channel settlement covers a specific request amount. Our evidence check preserves that outcome as unknown.

## Inputs

- [FLOP request-to-settlement feature request #660](https://github.com/flop-labs/network/issues/660).
- [Published gateway receipt, request ending 23f17](https://github.com/flop-labs/network/issues/308#issuecomment-6968748859). The receipt state is estimated; settled spend and terminal event are absent.
- [Pinned third-party replay of the FLOP Devnet channel](https://github.com/sunriseblack/flop-agent/blob/d284a5aa9792c6b384fd8b15a0aa43f93200a083/EXPEDITION_2026-11-21.md#gateway-receipt-and-settlement-reconciliation). This reports settlement at block 4,014,811 and 60,971,428,571,391,361 raw units paid to the miner.

This replay uses the relevant public fields, not the original signed receipt bytes or an authenticated chain proof. A fresh public RPC/explorer read timed out. DACS did not run inside FLOP, submit any transactions, verify a gateway signature, or establish any buyer-specific amount. This is an evidence-layer demonstration in the Integration Lab, not a protocol change.

## Reproduce

Save the code block as `replay.js` and run `node replay.js`. No dependencies, network access, or keys are required.

```js
const receipt = {
  "request": "23f17",
  "channel_id": "0x625606bb24f0e82fa235bce993504fde776c4879b84a37bae92decba2c71aea3",
  "state": "estimated",
  "settled_spend_raw": null,
  "terminal_event": null
};
const observation = {
  "channel": "0x625606bb24f0e82fa235bce993504fde776c4879b84a37bae92decba2c71aea3",
  "block": 4014811,
  "minerPaidRaw": "60971428571391361"
};

function run(r, o) {
  if (!o) return {channel: "UNKNOWN", request: "UNKNOWN"};
  if (r.channel_id !== o.channel) return {channel: "MISMATCH", request: "UNKNOWN"};
  // Published excerpts have no authenticated per-request allocation.
  return {channel: "MATCHED_PUBLISHED_RECORDS", request: "UNKNOWN",
          status: r.state, reportedCharge: r.settled_spend_raw,
          settlementBlock: o.block, minerPaidRaw: o.minerPaidRaw};
}
const out = run(receipt, observation);
const tests = {
  "full channel ID matches": out.channel === "MATCHED_PUBLISHED_RECORDS",
  "request attribution remains unknown": out.request === "UNKNOWN",
  "estimated gateway state is preserved": out.status === "estimated",
  "absent settled charge remains null": out.reportedCharge === null,
  "missing channel observation stays unknown": run(receipt, null).channel === "UNKNOWN",
  "different channel does not match": run(receipt, {...observation, channel: "0x" + "0".repeat(64)}).channel === "MISMATCH"
};
for (const [label, ok] of Object.entries(tests)) {
  if (!ok) throw new Error("FAIL " + label);
  console.log("PASS " + label);
}
console.log(JSON.stringify(out));
```

## Captured output

```text
PASS full channel ID matches
PASS request attribution remains unknown
PASS estimated gateway state is preserved
PASS absent settled charge remains null
PASS missing channel observation stays unknown
PASS different channel does not match
{"channel":"MATCHED_PUBLISHED_RECORDS","request":"UNKNOWN","status":"estimated","reportedCharge":null,"settlementBlock":4014811,"minerPaidRaw":"60971428571391361"}
```

## What closes the gap

One public or redacted FLOP testnet receipt with an authenticated gateway mapping from request ID and attributable charge to the settlement event, plus an official verification key or verifier. A channel total, or a matching amount alone, does not establish that mapping.

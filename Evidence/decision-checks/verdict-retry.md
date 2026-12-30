# Can a verdict for another request pass the same ID and realm check?

**DACS Integration Lab** · 6/6 expected outcomes reproduced · Offline synthetic study · 30 December 2026

The verdict intent draft binds a record to a challenge ID, realm and request digest. The second case keeps ID, realm and amount fixed but changes the order.

[Public design reference](https://datatracker.ietf.org/doc/html/draft-wright-payment-verdict-intent-01) · Payment verdict intent · revision 01, section 3.7

## Findings

| Test | Expected | Observed |
|---|---|---|
| Same challenge | `BOUND` | `BOUND` |
| Same amount, different request | `OTHER_REQUEST` | `OTHER_REQUEST` |
| Different realm | `OTHER_CHALLENGE` | `OTHER_CHALLENGE` |
| Already consumed | `REPLAY` | `REPLAY` |
| Missing second record | `UNRESOLVED` | `UNRESOLVED` |
| Edited after signing | `INVALID_SIGNATURE` | `INVALID_SIGNATURE` |

BOUND establishes only this reference check. The spent flag is a snapshot. No HTTP payment, concurrency control, verification policy or settlement was tested.

## Reproduce the comparison

Left holds a simplified challenge and simulated consumption flag. Right holds the verdict reference. Compare ID and realm, then SHA-256 of the compact sorted request object, then the used flag. The alternate request is {"order":"B","units":10}.

For each row verify the left record, then the right if present. An absent right record yields UNRESOLVED. A failed signature yields INVALID_SIGNATURE before field comparisons. Sample report digests use the literal UTF-8 strings `report-v2` and `report-v1` without a newline.

Both signing roles use separate disposable Lab keys under one operator. All records below are synthetic. Neither key identifies an external party. Treat this as a test of the stated rule only. No vendor integration, endorsement, DACS conformance or production use is claimed.

[Offline signature check and encoding](README.md#replay) · Fixture SHA-256 over the compact object below, excluding the trailing line break

`1976f5bd29ea7b965e0eb20f20e13432519890ab2680505ef4d2407b0c8bc2a1`

<details>
<summary>Signed test inputs, public keys and recorded outcomes</summary>

```json
{"keys":{"left":"TAFZ2DsIojULi9Tn+mk7eyeWc9W6o5ypj003XcRnfWg=","right":"NLRDdz0kO0CiHH88IkO6DWIYYXhJJxEy4SU87C8ooJc="},"tests":[{"expected":"BOUND","label":"Same challenge","left":{"data":{"casebook":"verdict-retry","id":"C","realm":"shop","request":{"order":"A","units":10},"role":"left","used":false},"signature":"yUIyGMkLPlHirINQDdoih9XJRK7L54Dl71u8z5TP8xqNYRFMllulej9lSKS+cH+QbkHryR0KxbtquAdmB7jeBQ=="},"observed":"BOUND","right":{"data":{"casebook":"verdict-retry","id":"C","realm":"shop","request_sha256":"8aee5e683782940ae6600454a0d93374b92a592428192a65088f5c8ed6e2ea73","role":"right"},"signature":"NYS/Z9CBWP4SE8U251Tv+QBsapo66JbFX+X3SJUU6tng1h4BYlCq4xrTaGoQUfbWLqmp4r9AGEGU5d/tdizYAg=="}},{"expected":"OTHER_REQUEST","label":"Same amount, different request","left":{"data":{"casebook":"verdict-retry","id":"C","realm":"shop","request":{"order":"A","units":10},"role":"left","used":false},"signature":"yUIyGMkLPlHirINQDdoih9XJRK7L54Dl71u8z5TP8xqNYRFMllulej9lSKS+cH+QbkHryR0KxbtquAdmB7jeBQ=="},"observed":"OTHER_REQUEST","right":{"data":{"casebook":"verdict-retry","id":"C","realm":"shop","request_sha256":"04ac736a5ec4b366073145c37793b894d1242fe719c45e587ea535b5e6b48d80","role":"right"},"signature":"YfFSypXV3Zi/m6IfUi7LH1ApDiq8dL0gI9jjkC2IFhh2QKMQr2oUqtgzaT+0Fr83veDM4i+xFUxNczF4CBFpAg=="}},{"expected":"OTHER_CHALLENGE","label":"Different realm","left":{"data":{"casebook":"verdict-retry","id":"C","realm":"shop","request":{"order":"A","units":10},"role":"left","used":false},"signature":"yUIyGMkLPlHirINQDdoih9XJRK7L54Dl71u8z5TP8xqNYRFMllulej9lSKS+cH+QbkHryR0KxbtquAdmB7jeBQ=="},"observed":"OTHER_CHALLENGE","right":{"data":{"casebook":"verdict-retry","id":"C","realm":"store","request_sha256":"8aee5e683782940ae6600454a0d93374b92a592428192a65088f5c8ed6e2ea73","role":"right"},"signature":"cc8hc8HvdoVj4JHWFRbi6NBHeP+Tkuc94+tOkSNrSQ/C0O0fZL/kgi7EwIEi2ALs5kShqUljIo7YFxYULy42Bw=="}},{"expected":"REPLAY","label":"Already consumed","left":{"data":{"casebook":"verdict-retry","id":"C","realm":"shop","request":{"order":"A","units":10},"role":"left","used":true},"signature":"tjC8eWYXZmWwAdJP/Qzjb+zw6MEQPPTQ4Ng+CAu2n4YWHNzVt4loKryKuMtEfqTtNwlQxqZf4g/65iY+PhvdBQ=="},"observed":"REPLAY","right":{"data":{"casebook":"verdict-retry","id":"C","realm":"shop","request_sha256":"8aee5e683782940ae6600454a0d93374b92a592428192a65088f5c8ed6e2ea73","role":"right"},"signature":"NYS/Z9CBWP4SE8U251Tv+QBsapo66JbFX+X3SJUU6tng1h4BYlCq4xrTaGoQUfbWLqmp4r9AGEGU5d/tdizYAg=="}},{"expected":"UNRESOLVED","label":"Missing second record","left":{"data":{"casebook":"verdict-retry","id":"C","realm":"shop","request":{"order":"A","units":10},"role":"left","used":false},"signature":"yUIyGMkLPlHirINQDdoih9XJRK7L54Dl71u8z5TP8xqNYRFMllulej9lSKS+cH+QbkHryR0KxbtquAdmB7jeBQ=="},"observed":"UNRESOLVED","right":null},{"expected":"INVALID_SIGNATURE","label":"Edited after signing","left":{"data":{"casebook":"verdict-retry","id":"C","realm":"shop","request":{"order":"A","units":10},"role":"left","used":false},"signature":"yUIyGMkLPlHirINQDdoih9XJRK7L54Dl71u8z5TP8xqNYRFMllulej9lSKS+cH+QbkHryR0KxbtquAdmB7jeBQ=="},"observed":"INVALID_SIGNATURE","right":{"data":{"casebook":"verdict-retry","edited":true,"id":"C","realm":"shop","request_sha256":"8aee5e683782940ae6600454a0d93374b92a592428192a65088f5c8ed6e2ea73","role":"right"},"signature":"NYS/Z9CBWP4SE8U251Tv+QBsapo66JbFX+X3SJUU6tng1h4BYlCq4xrTaGoQUfbWLqmp4r9AGEGU5d/tdizYAg=="}}]}
```

</details>

# Which action produced the external result?

**DACS Integration Lab** · 6/6 expected outcomes reproduced · Offline synthetic study · 30 December 2026

A delegation can cover multiple executions of the same action. This exercise checks whether a signed downstream observation refers to the intended call.

[Public design reference](https://datatracker.ietf.org/doc/html/draft-nelson-agent-delegation-receipts-15) · Agent Delegation Receipts · revision 15, section 2.4

## Findings

| Test | Expected | Observed |
|---|---|---|
| Within scope and time | `LINKED` | `LINKED` |
| Valid scope, different retry | `OTHER_CALL` | `OTHER_CALL` |
| At expiry | `OUTSIDE_WINDOW` | `OUTSIDE_WINDOW` |
| Different action | `OUT_OF_SCOPE` | `OUT_OF_SCOPE` |
| Missing second record | `UNRESOLVED` | `UNRESOLVED` |
| Edited after signing | `INVALID_SIGNATURE` | `INVALID_SIGNATURE` |

LINKED means the signed fields align. A result for B cannot close A. No real grant, external execution, hardware attestation or human approval was verified.

## Reproduce the comparison

Left is a simplified grant plus the intended call reference. Right is an external observation carrying the call ID, action and execution time in seconds. Check the half-open interval [10,60), the action, then the call reference.

For each row verify the left record, then the right if present. An absent right record yields UNRESOLVED. A failed signature yields INVALID_SIGNATURE before field comparisons. Sample report digests use the literal UTF-8 strings `report-v2` and `report-v1` without a newline.

Both signing roles use separate disposable Lab keys under one operator. All records below are synthetic. Neither key identifies an external party. Treat this as a test of the stated rule only. No vendor integration, endorsement, DACS conformance or production use is claimed.

[Offline signature check and encoding](README.md#replay) · Fixture SHA-256 over the compact object below, excluding the trailing line break

`073e0c990637f4cc29c7ff03a0bfe1f67231f72cc9233e6ded2ac5765e942e12`

<details>
<summary>Signed test inputs, public keys and recorded outcomes</summary>

```json
{"keys":{"left":"kj0N06KbjVXz4xr0QzA/KmyBFb2IrZ+lpE2LzptbRu8=","right":"l7iGpbX4ejPQBCrYsfLMsQpYLx3rJeTlh62aZdIFIbw="},"tests":[{"expected":"LINKED","label":"Within scope and time","left":{"data":{"action":"send","call":"A","casebook":"delegated-outcome","end":60,"role":"left","start":10},"signature":"AQIpHdFNv1i+vGB68oewVXqEvGJUZJDimgtHVR1zeUsUsM/Te85XYb1wXInjID/zo8tP0LDokIpWNTJZRHJqBA=="},"observed":"LINKED","right":{"data":{"action":"send","at":59,"call":"A","casebook":"delegated-outcome","role":"right"},"signature":"Bh0HaWkyfzinn4CfnBWudIDVaBZtLuupE3YE5gx1hPzfksYGKj3xngcE7HK2j09dKvj6y+sA5DDlqGwpQOc5AQ=="}},{"expected":"OTHER_CALL","label":"Valid scope, different retry","left":{"data":{"action":"send","call":"A","casebook":"delegated-outcome","end":60,"role":"left","start":10},"signature":"AQIpHdFNv1i+vGB68oewVXqEvGJUZJDimgtHVR1zeUsUsM/Te85XYb1wXInjID/zo8tP0LDokIpWNTJZRHJqBA=="},"observed":"OTHER_CALL","right":{"data":{"action":"send","at":59,"call":"B","casebook":"delegated-outcome","role":"right"},"signature":"qFNbwlCgRXd1Uj1z/pJpK6NuKUSEdqOaWEM95bzDhKuQiSvRLMLNNRGd00YaeZwNh9CScjfKVhujfpzTqqorCw=="}},{"expected":"OUTSIDE_WINDOW","label":"At expiry","left":{"data":{"action":"send","call":"A","casebook":"delegated-outcome","end":60,"role":"left","start":10},"signature":"AQIpHdFNv1i+vGB68oewVXqEvGJUZJDimgtHVR1zeUsUsM/Te85XYb1wXInjID/zo8tP0LDokIpWNTJZRHJqBA=="},"observed":"OUTSIDE_WINDOW","right":{"data":{"action":"send","at":60,"call":"A","casebook":"delegated-outcome","role":"right"},"signature":"Rc54tP9yeS6saD5UcxXZJBuztUINwVFHQUi2VzhiOJBXDjpPtvv5jvbaC2/R0RqBrV7rBzrVDn46flEv6IhzDQ=="}},{"expected":"OUT_OF_SCOPE","label":"Different action","left":{"data":{"action":"send","call":"A","casebook":"delegated-outcome","end":60,"role":"left","start":10},"signature":"AQIpHdFNv1i+vGB68oewVXqEvGJUZJDimgtHVR1zeUsUsM/Te85XYb1wXInjID/zo8tP0LDokIpWNTJZRHJqBA=="},"observed":"OUT_OF_SCOPE","right":{"data":{"action":"delete","at":59,"call":"A","casebook":"delegated-outcome","role":"right"},"signature":"AevvKdi1vQoKFzGqIaUrjyWAAOQFe4hF083dPw/3/GfdsbPnmSLIt83z4wzgHP8OoHq7k5apF/ad594oSWZkDw=="}},{"expected":"UNRESOLVED","label":"Missing second record","left":{"data":{"action":"send","call":"A","casebook":"delegated-outcome","end":60,"role":"left","start":10},"signature":"AQIpHdFNv1i+vGB68oewVXqEvGJUZJDimgtHVR1zeUsUsM/Te85XYb1wXInjID/zo8tP0LDokIpWNTJZRHJqBA=="},"observed":"UNRESOLVED","right":null},{"expected":"INVALID_SIGNATURE","label":"Edited after signing","left":{"data":{"action":"send","call":"A","casebook":"delegated-outcome","end":60,"role":"left","start":10},"signature":"AQIpHdFNv1i+vGB68oewVXqEvGJUZJDimgtHVR1zeUsUsM/Te85XYb1wXInjID/zo8tP0LDokIpWNTJZRHJqBA=="},"observed":"INVALID_SIGNATURE","right":{"data":{"action":"send","at":59,"call":"A","casebook":"delegated-outcome","edited":true,"role":"right"},"signature":"Bh0HaWkyfzinn4CfnBWudIDVaBZtLuupE3YE5gx1hPzfksYGKj3xngcE7HK2j09dKvj6y+sA5DDlqGwpQOc5AQ=="}}]}
```

</details>

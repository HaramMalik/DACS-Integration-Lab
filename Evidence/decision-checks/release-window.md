# Can a requester flag the wrong report before a dispute deadline?

**DACS Integration Lab** · 6/6 expected outcomes reproduced · Offline synthetic study · 30 December 2026

AGIRAILS documents off-chain checks during a dispute window. This exercise tests a possible requester-side alert when a file is authentic but belongs to another deal.

[Public design reference](https://docs.agirails.io/) · AGIRAILS · ACTP delivery and disputes

## Findings

| Test | Expected | Observed |
|---|---|---|
| Same deal, correct version | `IN_WINDOW` | `IN_WINDOW` |
| Same bytes, another deal | `OTHER_DEAL` | `OTHER_DEAL` |
| Previous version | `WRONG_FILE` | `WRONG_FILE` |
| At cutoff | `TOO_LATE` | `TOO_LATE` |
| Missing second record | `UNRESOLVED` | `UNRESOLVED` |
| Edited after signing | `INVALID_SIGNATURE` | `INVALID_SIGNATURE` |

A matching file can still belong to another transaction. IN_WINDOW means the local evidence met the rule. It says nothing about contractual acceptance, the SDK, dispute filing or escrow release.

## Reproduce the comparison

Left is the agreed deal and file commitment. Right is a signed observation of the deal, file digest and observation time. Require the same deal and file first. The local alert must arrive strictly before second 60. The cutoff is illustrative.

For each row verify the left record, then the right if present. An absent right record yields UNRESOLVED. A failed signature yields INVALID_SIGNATURE before field comparisons. Sample report digests use the literal UTF-8 strings `report-v2` and `report-v1` without a newline.

Both signing roles use separate disposable Lab keys under one operator. All records below are synthetic. Neither key identifies an external party. Treat this as a test of the stated rule only. No vendor integration, endorsement, DACS conformance or production use is claimed.

[Offline signature check and encoding](README.md#replay) · Fixture SHA-256 over the compact object below, excluding the trailing line break

`fa963c41a51d1a0d0954f76c41aca48fb26cd2d2494ffa691e2efd104a0a91d8`

<details>
<summary>Signed test inputs, public keys and recorded outcomes</summary>

```json
{"keys":{"left":"GPybHZ12lgQn3fnZj+dr3HC/faBP9IY7aGHWwu7fyrs=","right":"Kv1Ssj964YEwicg4am7UiNxdxB9RQEvoas5TYBmLKA0="},"tests":[{"expected":"IN_WINDOW","label":"Same deal, correct version","left":{"data":{"casebook":"release-window","deadline":60,"deal":"A","file":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287","role":"left"},"signature":"rITWXr39CNDMYcwZ7sp9LXDjXPRhpXisN323zsBE62wFUN9NRyYXiCQ9Lu+fDyo94xNst7MWNor0XCd7YD/NAw=="},"observed":"IN_WINDOW","right":{"data":{"casebook":"release-window","deal":"A","file":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287","role":"right","seen":59},"signature":"jnGrBMSxoxY7y9dRKfy8f0b+a2IgfzOhKII0WztWEnY293bNtDtwvIcN4rMXun5/UlZqdkWbrTRa1ggLra+rAg=="}},{"expected":"OTHER_DEAL","label":"Same bytes, another deal","left":{"data":{"casebook":"release-window","deadline":60,"deal":"A","file":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287","role":"left"},"signature":"rITWXr39CNDMYcwZ7sp9LXDjXPRhpXisN323zsBE62wFUN9NRyYXiCQ9Lu+fDyo94xNst7MWNor0XCd7YD/NAw=="},"observed":"OTHER_DEAL","right":{"data":{"casebook":"release-window","deal":"B","file":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287","role":"right","seen":59},"signature":"/bKdDH3zqze1ILJmbH6CrXj9WHjQvE/BjoEYA56hHE0oHaccJ+9wyUX7sEXR933aKQ2UEpjX1y/unDytQcx+Bw=="}},{"expected":"WRONG_FILE","label":"Previous version","left":{"data":{"casebook":"release-window","deadline":60,"deal":"A","file":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287","role":"left"},"signature":"rITWXr39CNDMYcwZ7sp9LXDjXPRhpXisN323zsBE62wFUN9NRyYXiCQ9Lu+fDyo94xNst7MWNor0XCd7YD/NAw=="},"observed":"WRONG_FILE","right":{"data":{"casebook":"release-window","deal":"A","file":"cf7ffa9a57f2323fad49a3207ba32fda31f1f4c3339abe23c84ce9f8339c54e9","role":"right","seen":59},"signature":"u4GAM4qoAFaujQsivDIKZdcwzPuJXgffbHb+oaZcPbQDYIt/PLtF5SSBBadqAEhhwg6h4jSiiYiDgJ+GjEpfAQ=="}},{"expected":"TOO_LATE","label":"At cutoff","left":{"data":{"casebook":"release-window","deadline":60,"deal":"A","file":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287","role":"left"},"signature":"rITWXr39CNDMYcwZ7sp9LXDjXPRhpXisN323zsBE62wFUN9NRyYXiCQ9Lu+fDyo94xNst7MWNor0XCd7YD/NAw=="},"observed":"TOO_LATE","right":{"data":{"casebook":"release-window","deal":"A","file":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287","role":"right","seen":60},"signature":"4GsruZD4dMbpXr7TkR+fNAv4iFPIBmc8i38n2h7vWYXjVpk2MALmSCvUdD1dLFgUZtD4OT5z1Y6wXiUyAloVBQ=="}},{"expected":"UNRESOLVED","label":"Missing second record","left":{"data":{"casebook":"release-window","deadline":60,"deal":"A","file":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287","role":"left"},"signature":"rITWXr39CNDMYcwZ7sp9LXDjXPRhpXisN323zsBE62wFUN9NRyYXiCQ9Lu+fDyo94xNst7MWNor0XCd7YD/NAw=="},"observed":"UNRESOLVED","right":null},{"expected":"INVALID_SIGNATURE","label":"Edited after signing","left":{"data":{"casebook":"release-window","deadline":60,"deal":"A","file":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287","role":"left"},"signature":"rITWXr39CNDMYcwZ7sp9LXDjXPRhpXisN323zsBE62wFUN9NRyYXiCQ9Lu+fDyo94xNst7MWNor0XCd7YD/NAw=="},"observed":"INVALID_SIGNATURE","right":{"data":{"casebook":"release-window","deal":"A","edited":true,"file":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287","role":"right","seen":59},"signature":"jnGrBMSxoxY7y9dRKfy8f0b+a2IgfzOhKII0WztWEnY293bNtDtwvIcN4rMXun5/UlZqdkWbrTRa1ggLra+rAg=="}}]}
```

</details>

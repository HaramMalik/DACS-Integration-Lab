# Does a matching file identify which retry arrived?

**DACS Integration Lab** · 6/6 expected outcomes reproduced · Offline synthetic study · 30 December 2026

Two deliveries under the same terms contain identical bytes. Section 9.3 of the settlement records draft distinguishes content matching from payment agreement. This exercise adds a separate attempt comparison.

[Public design reference](https://datatracker.ietf.org/doc/html/draft-mih-agent-settlement-records-01) · Two-Party Settlement Records · revision 01

## Findings

| Test | Expected | Observed |
|---|---|---|
| Same attempt | `SAME_ATTEMPT` | `SAME_ATTEMPT` |
| Identical file, retry B | `CONTENT_ONLY` | `CONTENT_ONLY` |
| Different bytes | `CONTENT_MISMATCH` | `CONTENT_MISMATCH` |
| Different terms | `OTHER_TERMS` | `OTHER_TERMS` |
| Missing second record | `UNRESOLVED` | `UNRESOLVED` |
| Edited after signing | `INVALID_SIGNATURE` | `INVALID_SIGNATURE` |

Content can match even when the receiver identifies a different retry. Keep that fact separate from the draft’s delivery state. No payment legs, fees or native capsule verification are modeled.

## Reproduce the comparison

Left represents the sender and right the receiver. Compare terms first, then content, then the shared attempt label. A different attempt with the same bytes gives CONTENT_ONLY. Assume the labels were authenticated before signing.

For each row verify the left record, then the right if present. An absent right record yields UNRESOLVED. A failed signature yields INVALID_SIGNATURE before field comparisons. Sample report digests use the literal UTF-8 strings `report-v2` and `report-v1` without a newline.

Both signing roles use separate disposable Lab keys under one operator. All records below are synthetic. Neither key identifies an external party. Treat this as a test of the stated rule only. No vendor integration, endorsement, DACS conformance or production use is claimed.

[Offline signature check and encoding](README.md#replay) · Fixture SHA-256 over the compact object below, excluding the trailing line break

`817f1465e3844e4c026811faed617dd6001739af0a8dfa0f3d6531344b65ff8f`

<details>
<summary>Signed test inputs, public keys and recorded outcomes</summary>

```json
{"keys":{"left":"nWx6ACaLph8xh5yWogbOE2C0tXFZeW/KwICSHDEl5Oo=","right":"ohEjnql5dMzUBL3iy6/1PoDKjWnhW2Iv/mAdCsnzgNQ="},"tests":[{"expected":"SAME_ATTEMPT","label":"Same attempt","left":{"data":{"attempt":"A","casebook":"two-sided-delivery","content":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287","role":"left","terms":"T"},"signature":"AENa+zREJ+DNj65MVyUgoA+MokEtWmyTAv8nND5gIUrTtUiXj6a9+Sp5re1NuQufjS9a0fW1dywG9nTUtuytBg=="},"observed":"SAME_ATTEMPT","right":{"data":{"attempt":"A","casebook":"two-sided-delivery","content":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287","role":"right","terms":"T"},"signature":"vU27YrOUrYYzo0ingv3S3heitdKiFl3BVQlr5g7/xzfyP/7u9O+mbwCujTDFShm+j3AO8iAkFWxJt3FZ/vwxAA=="}},{"expected":"CONTENT_ONLY","label":"Identical file, retry B","left":{"data":{"attempt":"A","casebook":"two-sided-delivery","content":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287","role":"left","terms":"T"},"signature":"AENa+zREJ+DNj65MVyUgoA+MokEtWmyTAv8nND5gIUrTtUiXj6a9+Sp5re1NuQufjS9a0fW1dywG9nTUtuytBg=="},"observed":"CONTENT_ONLY","right":{"data":{"attempt":"B","casebook":"two-sided-delivery","content":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287","role":"right","terms":"T"},"signature":"7nxRbymCkvUEHdLXaitMaEmBfmYDuliLDUw59XmDn1Xo+FWlALWnsNxGeUICxSszswhljs779k/V5yDcwrCoAQ=="}},{"expected":"CONTENT_MISMATCH","label":"Different bytes","left":{"data":{"attempt":"A","casebook":"two-sided-delivery","content":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287","role":"left","terms":"T"},"signature":"AENa+zREJ+DNj65MVyUgoA+MokEtWmyTAv8nND5gIUrTtUiXj6a9+Sp5re1NuQufjS9a0fW1dywG9nTUtuytBg=="},"observed":"CONTENT_MISMATCH","right":{"data":{"attempt":"A","casebook":"two-sided-delivery","content":"cf7ffa9a57f2323fad49a3207ba32fda31f1f4c3339abe23c84ce9f8339c54e9","role":"right","terms":"T"},"signature":"FaKDR69ZJun3LViFKE12yrPRDde0yrLzRAMMBrB+HxgbY5IvxOQJoWEgszeeCiKQTx790DQUbG4auawOt6c1BA=="}},{"expected":"OTHER_TERMS","label":"Different terms","left":{"data":{"attempt":"A","casebook":"two-sided-delivery","content":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287","role":"left","terms":"T"},"signature":"AENa+zREJ+DNj65MVyUgoA+MokEtWmyTAv8nND5gIUrTtUiXj6a9+Sp5re1NuQufjS9a0fW1dywG9nTUtuytBg=="},"observed":"OTHER_TERMS","right":{"data":{"attempt":"A","casebook":"two-sided-delivery","content":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287","role":"right","terms":"U"},"signature":"rifaXnYcvhq1TQLR7I9ZZeCB7VeAXPj8da5b/ZMmtjadfyqfS9ia4+j0Qai4ddPddbIY7nm3N/pDmxU8bmQABQ=="}},{"expected":"UNRESOLVED","label":"Missing second record","left":{"data":{"attempt":"A","casebook":"two-sided-delivery","content":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287","role":"left","terms":"T"},"signature":"AENa+zREJ+DNj65MVyUgoA+MokEtWmyTAv8nND5gIUrTtUiXj6a9+Sp5re1NuQufjS9a0fW1dywG9nTUtuytBg=="},"observed":"UNRESOLVED","right":null},{"expected":"INVALID_SIGNATURE","label":"Edited after signing","left":{"data":{"attempt":"A","casebook":"two-sided-delivery","content":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287","role":"left","terms":"T"},"signature":"AENa+zREJ+DNj65MVyUgoA+MokEtWmyTAv8nND5gIUrTtUiXj6a9+Sp5re1NuQufjS9a0fW1dywG9nTUtuytBg=="},"observed":"INVALID_SIGNATURE","right":{"data":{"attempt":"A","casebook":"two-sided-delivery","content":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287","edited":true,"role":"right","terms":"T"},"signature":"vU27YrOUrYYzo0ingv3S3heitdKiFl3BVQlr5g7/xzfyP/7u9O+mbwCujTDFShm+j3AO8iAkFWxJt3FZ/vwxAA=="}}]}
```

</details>

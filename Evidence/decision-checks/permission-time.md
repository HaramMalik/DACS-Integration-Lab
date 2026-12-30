# Can a later permission check explain an earlier decision?

**DACS Integration Lab** · 7/7 expected outcomes reproduced · Offline synthetic study · 30 December 2026

A reviewer sees a positive check and a transaction decision for the same instruction. The order of those events determines whether the check could have informed that decision.

[Public design reference](https://insumermodel.com/standards/) · InsumerAPI · public standards discussion

## Findings

| Test | Expected | Observed |
|---|---|---|
| Check precedes decision | `IN_WINDOW` | `IN_WINDOW` |
| Check arrives after decision | `LATE_CHECK` | `LATE_CHECK` |
| Decision at expiry | `STALE` | `STALE` |
| Another order | `OTHER_ORDER` | `OTHER_ORDER` |
| Fresh negative check | `DENIED` | `DENIED` |
| Missing second record | `UNRESOLVED` | `UNRESOLVED` |
| Edited after signing | `INVALID_SIGNATURE` | `INVALID_SIGNATURE` |

A check at second 61 cannot support a decision at second 60. IN_WINDOW establishes timing compatibility only. Proving actual use requires a decision record bound to the check and trustworthy ordering. No real InsumerAPI response, live merchant, wallet, revocation feed or transaction was used.

## Reproduce the comparison

Left is a synthetic permission observation. Right is an application decision time. Require the same instruction, then observed ≤ decision < expiry in seconds, then a positive permission value. Each row stands alone.

For each row verify the left record, then the right if present. An absent right record yields UNRESOLVED. A failed signature yields INVALID_SIGNATURE before field comparisons. Sample report digests use the literal UTF-8 strings `report-v2` and `report-v1` without a newline.

Both signing roles use separate disposable Lab keys under one operator. All records below are synthetic. Neither key identifies an external party. Treat this as a test of the stated rule only. No vendor integration, endorsement, DACS conformance or production use is claimed.

[Offline signature check and encoding](README.md#replay) · Fixture SHA-256 over the compact object below, excluding the trailing line break

`899b1f4878f5d0e9d7a62a297c53cddd7dadb366a9380fccdfd0de73a51eb403`

<details>
<summary>Signed test inputs, public keys and recorded outcomes</summary>

```json
{"keys":{"left":"TcnvLBXbnOG+xVcO6VQHxDXJ9sNuYz3ux9Vv7aU3/As=","right":"zpYn760hQXBzTdyoelakpPDq+LbHCeZ/LLQDJI/KsfA="},"tests":[{"expected":"IN_WINDOW","label":"Check precedes decision","left":{"data":{"casebook":"permission-time","expiry":65,"instruction":"A","observed":55,"permitted":true,"role":"left"},"signature":"4C//yL8d463kR8hUipKuGKWc2z2toFClQJGc9RWeoyDPa+Jo236n1nnFGQv8LOuVIWYh7+KG4o7CeGuYaoU8Cg=="},"observed":"IN_WINDOW","right":{"data":{"at":60,"casebook":"permission-time","instruction":"A","role":"right"},"signature":"JkUv4MQ8IXbXtOjIT+fK4ktuHXR8VHLPmL+EHYDG2DxExVF4kGTZFeyarYk1/pkymJIF6uSpJ/On1o3o0CXtDA=="}},{"expected":"LATE_CHECK","label":"Check arrives after decision","left":{"data":{"casebook":"permission-time","expiry":65,"instruction":"A","observed":61,"permitted":true,"role":"left"},"signature":"Z0D/76eBslKOnaKs1gkmNq08XdfX6YGEsheXVKKvv7/GWSbsi1VPmD1KyC6Ce7fQTZxQWvrK3YIFRp+zhX5+AQ=="},"observed":"LATE_CHECK","right":{"data":{"at":60,"casebook":"permission-time","instruction":"A","role":"right"},"signature":"JkUv4MQ8IXbXtOjIT+fK4ktuHXR8VHLPmL+EHYDG2DxExVF4kGTZFeyarYk1/pkymJIF6uSpJ/On1o3o0CXtDA=="}},{"expected":"STALE","label":"Decision at expiry","left":{"data":{"casebook":"permission-time","expiry":65,"instruction":"A","observed":55,"permitted":true,"role":"left"},"signature":"4C//yL8d463kR8hUipKuGKWc2z2toFClQJGc9RWeoyDPa+Jo236n1nnFGQv8LOuVIWYh7+KG4o7CeGuYaoU8Cg=="},"observed":"STALE","right":{"data":{"at":65,"casebook":"permission-time","instruction":"A","role":"right"},"signature":"QMSxblL7+glvXyaHxy8VlvVxeZdeTo8ZGFwcsxgnmRIH7A9Bt9oGZM7VhM7XAmJQovTV7emqwBHOUPLq4sFRBQ=="}},{"expected":"OTHER_ORDER","label":"Another order","left":{"data":{"casebook":"permission-time","expiry":65,"instruction":"A","observed":55,"permitted":true,"role":"left"},"signature":"4C//yL8d463kR8hUipKuGKWc2z2toFClQJGc9RWeoyDPa+Jo236n1nnFGQv8LOuVIWYh7+KG4o7CeGuYaoU8Cg=="},"observed":"OTHER_ORDER","right":{"data":{"at":60,"casebook":"permission-time","instruction":"B","role":"right"},"signature":"MOAuHgQjexwPtYfpanoZH+6Et3kQlo03zKgemogfF3vYROvkndyWxwI0/heJLwssKUL/2vzDaWH4/QaTrluWBQ=="}},{"expected":"DENIED","label":"Fresh negative check","left":{"data":{"casebook":"permission-time","expiry":65,"instruction":"A","observed":55,"permitted":false,"role":"left"},"signature":"izDJU/5MrMi2eeiXqhtIQS9Q38VHO9UE8MyN57U8o2jtlgOPSJwIqJ1LUSqE8ehYC/HH7eWRiMEpARKBLxJ5Cw=="},"observed":"DENIED","right":{"data":{"at":60,"casebook":"permission-time","instruction":"A","role":"right"},"signature":"JkUv4MQ8IXbXtOjIT+fK4ktuHXR8VHLPmL+EHYDG2DxExVF4kGTZFeyarYk1/pkymJIF6uSpJ/On1o3o0CXtDA=="}},{"expected":"UNRESOLVED","label":"Missing second record","left":{"data":{"casebook":"permission-time","expiry":65,"instruction":"A","observed":55,"permitted":true,"role":"left"},"signature":"4C//yL8d463kR8hUipKuGKWc2z2toFClQJGc9RWeoyDPa+Jo236n1nnFGQv8LOuVIWYh7+KG4o7CeGuYaoU8Cg=="},"observed":"UNRESOLVED","right":null},{"expected":"INVALID_SIGNATURE","label":"Edited after signing","left":{"data":{"casebook":"permission-time","expiry":65,"instruction":"A","observed":55,"permitted":true,"role":"left"},"signature":"4C//yL8d463kR8hUipKuGKWc2z2toFClQJGc9RWeoyDPa+Jo236n1nnFGQv8LOuVIWYh7+KG4o7CeGuYaoU8Cg=="},"observed":"INVALID_SIGNATURE","right":{"data":{"at":60,"casebook":"permission-time","edited":true,"instruction":"A","role":"right"},"signature":"JkUv4MQ8IXbXtOjIT+fK4ktuHXR8VHLPmL+EHYDG2DxExVF4kGTZFeyarYk1/pkymJIF6uSpJ/On1o3o0CXtDA=="}}]}
```

</details>

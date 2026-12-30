# Does the verdict cover this signed delivery or just the same work?

**DACS Integration Lab** · 6/6 expected outcomes reproduced · Offline synthetic study · 30 December 2026

PACT revision 03 distinguishes the work digest from the digest of a signed Delivery. Here A and B carry identical work under the same contract. Only their delivery labels and signatures differ.

[Public design reference](https://datatracker.ietf.org/doc/html/draft-laxsharma-pact-03) · PACT · revision 03, sections 3.4–3.5

## Findings

| Test | Expected | Observed |
|---|---|---|
| Pass for delivery A | `PASS_BOUND` | `PASS_BOUND` |
| Same work, verdict for B | `OTHER_DELIVERY` | `OTHER_DELIVERY` |
| Another contract | `OTHER_CONTRACT` | `OTHER_CONTRACT` |
| Explicit failure for A | `FAIL_BOUND` | `FAIL_BOUND` |
| Missing second record | `UNRESOLVED` | `UNRESOLVED` |
| Edited after signing | `INVALID_SIGNATURE` | `INVALID_SIGNATURE` |

A genuine PASS for B cannot establish a PASS for A. This small model uses bare hex and Lab envelopes. It does not implement PACT wire encoding, contract verification or funds release.

## Reproduce the comparison

Left represents the seller’s signed delivery and right a signed verdict. Check contract equality, then compare delivery_hash against SHA-256 of the complete left envelope including its signature. Only then read PASS or FAIL. The alternate envelope below supplies B.

For each row verify the left record, then the right if present. An absent right record yields UNRESOLVED. A failed signature yields INVALID_SIGNATURE before field comparisons. Sample report digests use the literal UTF-8 strings `report-v2` and `report-v1` without a newline.

Both signing roles use separate disposable Lab keys under one operator. All records below are synthetic. Neither key identifies an external party. Treat this as a test of the stated rule only. No vendor integration, endorsement, DACS conformance or production use is claimed.

[Offline signature check and encoding](README.md#replay) · Fixture SHA-256 over the compact object below, excluding the trailing line break

`ae99f9e8b8063e3956c57ae50776f123b52a88e308674c5eeeeba4945f6a4a3a`

<details>
<summary>Signed test inputs, public keys and recorded outcomes</summary>

```json
{"alternate":{"data":{"casebook":"delivery-verdict","contract":"T","delivery":"B","role":"left","work_hash":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287"},"signature":"+cDbGn2+eOmoSlsfdlZoEwX8vONS0T3oKumwL+FpXUR5CDyLvpzornNChuJs7TY9dufzmmtBc+qxCbx2yvgXDA=="},"keys":{"left":"Y3Wib3YDL/jZNkl82dsrR02XzrtlUzMA+jVpmlEelyY=","right":"jUFhrhjvXR9ifotAVNUknS16Ogj3Crnl+GFgXllMmXU="},"tests":[{"expected":"PASS_BOUND","label":"Pass for delivery A","left":{"data":{"casebook":"delivery-verdict","contract":"T","delivery":"A","role":"left","work_hash":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287"},"signature":"V+DMqBAivbKtqHuCVvsvWAhs3x27jSzQbAs9rKq0IFNtKqZQ2FhZfVv5lFhaTQsJ2X1JxJBjhshm2S9B9blzBg=="},"observed":"PASS_BOUND","right":{"data":{"casebook":"delivery-verdict","contract":"T","delivery_hash":"de29769820a2549f7f1eb754db2d9041a77ae119e359f2df76298329bfe2e863","outcome":"PASS","role":"right"},"signature":"CedCkUu9u1wK9XJoVaNBjPFZQJ9Lnqz5agbMfEbJI4npryd3FtWgGI4LToznhW5PEe+ClW5RKNRsA07xEPv6Aw=="}},{"expected":"OTHER_DELIVERY","label":"Same work, verdict for B","left":{"data":{"casebook":"delivery-verdict","contract":"T","delivery":"A","role":"left","work_hash":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287"},"signature":"V+DMqBAivbKtqHuCVvsvWAhs3x27jSzQbAs9rKq0IFNtKqZQ2FhZfVv5lFhaTQsJ2X1JxJBjhshm2S9B9blzBg=="},"observed":"OTHER_DELIVERY","right":{"data":{"casebook":"delivery-verdict","contract":"T","delivery_hash":"494ffb2f48e405783768bffd80fff694ab7bf93ff6c5b117db852c813cee2377","outcome":"PASS","role":"right"},"signature":"Iyhg3t3TMtjCYxkSQjtK1EkcFNgM4C+zBzU26AKaIP8C9Q2wecdmsHPvpOugDueRgr8n/FGPDmcn08y5Zrm9Bg=="}},{"expected":"OTHER_CONTRACT","label":"Another contract","left":{"data":{"casebook":"delivery-verdict","contract":"T","delivery":"A","role":"left","work_hash":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287"},"signature":"V+DMqBAivbKtqHuCVvsvWAhs3x27jSzQbAs9rKq0IFNtKqZQ2FhZfVv5lFhaTQsJ2X1JxJBjhshm2S9B9blzBg=="},"observed":"OTHER_CONTRACT","right":{"data":{"casebook":"delivery-verdict","contract":"U","delivery_hash":"de29769820a2549f7f1eb754db2d9041a77ae119e359f2df76298329bfe2e863","outcome":"PASS","role":"right"},"signature":"OYPkg1b5Z63AAREBpK++2zUd2G+6xprhgKQ7Ij5toKa1G4FZUkcmulfbNtbCITvZ2xKuLE907WpL7VLrZvqDBw=="}},{"expected":"FAIL_BOUND","label":"Explicit failure for A","left":{"data":{"casebook":"delivery-verdict","contract":"T","delivery":"A","role":"left","work_hash":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287"},"signature":"V+DMqBAivbKtqHuCVvsvWAhs3x27jSzQbAs9rKq0IFNtKqZQ2FhZfVv5lFhaTQsJ2X1JxJBjhshm2S9B9blzBg=="},"observed":"FAIL_BOUND","right":{"data":{"casebook":"delivery-verdict","contract":"T","delivery_hash":"de29769820a2549f7f1eb754db2d9041a77ae119e359f2df76298329bfe2e863","outcome":"FAIL","role":"right"},"signature":"lBz3r1ER7TFZ508n8zEWa18AYFGJmHgfDh2sVBj/Cee6SEF+twXWMVAaMW+WtqtIWW9KI4ig9dIfk9tLtwFnCA=="}},{"expected":"UNRESOLVED","label":"Missing second record","left":{"data":{"casebook":"delivery-verdict","contract":"T","delivery":"A","role":"left","work_hash":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287"},"signature":"V+DMqBAivbKtqHuCVvsvWAhs3x27jSzQbAs9rKq0IFNtKqZQ2FhZfVv5lFhaTQsJ2X1JxJBjhshm2S9B9blzBg=="},"observed":"UNRESOLVED","right":null},{"expected":"INVALID_SIGNATURE","label":"Edited after signing","left":{"data":{"casebook":"delivery-verdict","contract":"T","delivery":"A","role":"left","work_hash":"3f6631543ea8fd7620458d1c45104d2479157415ce6bd2e02ff002b122f42287"},"signature":"V+DMqBAivbKtqHuCVvsvWAhs3x27jSzQbAs9rKq0IFNtKqZQ2FhZfVv5lFhaTQsJ2X1JxJBjhshm2S9B9blzBg=="},"observed":"INVALID_SIGNATURE","right":{"data":{"casebook":"delivery-verdict","contract":"T","delivery_hash":"de29769820a2549f7f1eb754db2d9041a77ae119e359f2df76298329bfe2e863","edited":true,"outcome":"PASS","role":"right"},"signature":"CedCkUu9u1wK9XJoVaNBjPFZQJ9Lnqz5agbMfEbJI4npryd3FtWgGI4LToznhW5PEe+ClW5RKNRsA07xEPv6Aw=="}}]}
```

</details>

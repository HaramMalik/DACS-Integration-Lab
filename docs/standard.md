# DACS v0.1 · source and scope

The [Demos Agent Commerce Standards](https://github.com/DACS-Agent-commerce/DACS-Standard) define five stages of agent commerce. Demos Network is a reference substrate. This lab tests a local example without contacting Demos infrastructure.

## Reproduce the source

The [upstream lifecycle vector](https://github.com/DACS-Agent-commerce/DACS-Standard/blob/4bb9e48a1095ab32c06c25b7c0b52018d3ce4091/conformance/vectors/dacs-v0.1-happy-path.json) is stored as [fixtures/lifecycle.json](../fixtures/lifecycle.json), with its [original MIT notice](../fixtures/LICENSE). The upstream revision is `4bb9e48a1095ab32c06c25b7c0b52018d3ce4091`. The runner pins the fixture’s SHA-256. Check out with LF line endings.

Read the [core specification](https://github.com/DACS-Agent-commerce/DACS-Standard/blob/4bb9e48a1095ab32c06c25b7c0b52018d3ce4091/spec/CORE.md), [verification stage](https://github.com/DACS-Agent-commerce/DACS-Standard/blob/4bb9e48a1095ab32c06c25b7c0b52018d3ce4091/spec/DACS-5-VERIFY.md) and [upstream vector notes](https://github.com/DACS-Agent-commerce/DACS-Standard/blob/4bb9e48a1095ab32c06c25b7c0b52018d3ce4091/conformance/vectors/README.md).

## What the runner checks

1. Read the five records in order. Match their kinds and domain prefixes. Recompute the hash of each complete artifact, including its signatures.
2. Check the shared job ID across stages 2–5 and the listing hash in the agreement and final bundle.
3. For signing, omit the top-level signature field or array. For the bundle also omit `anchoredByRole`, following §10.4.1. Prefix the resulting SHA-256 hexadecimal digest with the stage’s domain separator and verify each top-level signature against its supplied key.
4. Reject a missing stage, stage reordering, domain substitution, an edited payment amount, a rewritten bundle with a fresh hash and a duplicated signer.

The source uses legacy padded Base64. The demonstration preserves those bytes and does not validate current SIG-6 encoding. Canonicalization covers only the fixture’s JSON subset. Signer identity, role authorization, nested signatures, external records, rail finality and on-chain anchors remain outside the replay. The bundle’s vet and settlement arrays are empty. The replay does not prove a complete chain of external references.

## Demos integration boundaries

| Upstream capability | What a live integration would need |
| --- | --- |
| SR-1 · identity | Resolve signing identities and authorized roles |
| SR-2 · storage | Fetch anchored records and compare their content hashes |
| SR-3 · external evidence | Check the provenance and freshness of external attestations |
| SR-4 · coordination | Protect confidential negotiation data |
| SR-5 · settlement | Independently validate payment and finality on the chosen rail |

No substrate capability is exercised by this offline run. For implementation planning see the [builders guide](https://github.com/DACS-Agent-commerce/DACS-Standard/blob/4bb9e48a1095ab32c06c25b7c0b52018d3ce4091/docs/builders-guide.md), [flow trace](https://github.com/DACS-Agent-commerce/DACS-Standard/blob/4bb9e48a1095ab32c06c25b7c0b52018d3ce4091/docs/flow-trace.md) and [Demos SDK](https://www.npmjs.com/package/@kynesyslabs/demosdk).

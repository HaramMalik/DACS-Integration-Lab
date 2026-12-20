<a href="https://github.com/insumerapi"><img align="right" src="https://avatars.githubusercontent.com/u/333875889?v=4" width="72" alt="InsumerAPI GitHub profile"></a>

# Referencing an InsumerAPI attestation from an order

Can a reviewer tell whether an attestation covered the time of an order without copying its full contents into an order receipt? This offline example checks one historical public fixture against a synthetic order. It proposes an application-level reference for DACS implementers. It defines no new DACS fields.

From the lab root, run with Node.js 24.24.0 and its built-in ML-DSA-65 support.

```sh
node Evidence/insumerapi/verify.mjs
```

[78 expected outcomes](results.txt) · [Replay code](verify.mjs) · [Order reference](reference.json) · [Public test inputs](inputs.json)

## Scope and reference binding

This offline example supports only `insumer-attest-v2`. The classical `kid` in reference.json must match the response because it selects the signing input used to derive the digest. A v1 response requires different serialization and is rejected here.

Section 12 Check 2 recomputes the SHA-256 digest of each canonical evaluated condition and checks the 0x-prefixed value. Check 2a recounts true and false results. Both unsigned counts may be absent. A partial or inconsistent pair fails. The replay evaluates all six Section 12 verdicts independently before computing a separate order-reference decision.

For a live verifier, resolve trusted keys by identifier using the [issuer JWKS](https://api.insumermodel.com/v1/jwks) and validate the [post-quantum key binding](https://insumermodel.com/.well-known/pq-key-binding.json). Those network operations are outside this example.

## Evidence a reviewer needs

1. Keep the complete signed issuer response in an access-controlled evidence store. Resolve it by issuer, attestation ID, classical key ID and digest. This single-issuer example fixes the issuer to InsumerAPI. Preserve the original expiry with the response. This example reads the complete response.data object from the public vector in inputs.json. No external storage is contacted.
2. Verify the classical signature and evaluate the post-quantum companion separately. This example uses ES256 and ML-DSA-65 with bundled public keys. These demonstrate consistency with the snapshot and do not establish independent key trust. Apply the appropriate mode below.
3. Recompute each condition hash, check the result counts and apply expiry checks, then match the synthetic order ID, issuer attestation ID and SHA-256 digest of the domain-prefixed classical v2 signing input. The issuer does not sign the order ID. A live application must authenticate the order binding separately.
4. Compare the order time with the effective interval. The reference's until field is an exclusive Unix millisecond deadline. It may shorten the interval but cannot extend it. A digest alone cannot authenticate the response.

## Boundary cases

| Case | Decision |
|---|---|
| Expiry extends past the issuance limit by 1 ms, even with an order inside the original interval | Reject the attestation as tampered |
| Issuer expiry is earlier than the reference deadline | Reject the stale reference |
| Reference and issuer use the earlier deadline | Accept only while the order is in range |
| Any signed result indicates ERC-7710 delegation | Use the five-minute limit instead of the 30-minute default |

The [State Attestation Specification, §12 Check 4](https://insumermodel.com/state-attestation-spec/) describes the issuance limits. This example uses zero skew and rejects equality at the deadline, a stricter local policy. It accepts UTC timestamps with seconds or three fractional digits.

47 original cases remain (the missing-PQ historical expectation is intentionally corrected), plus 31 new mode, independent-verdict and synthetic policy cases. The output contains the six verdicts for every full-fixture replay. Five isolated condition cases and four isolated expiry-window cases from the original suite also remain. A signed delegation replay remains untested.

## Historical evidence and live authorization

[Section 12, Check 6](https://insumermodel.com/state-attestation-spec/) distinguishes these modes. This v2 raw-response demonstration evaluates a historical order as of its synthetic order time. It also simulates a live decision with an independently injected verifier time. Neither mode contacts a live service.

| Companion status | Historical order replay | Live replay from 2026-09-01 00:00:00 UTC |
|---|---|---|
| Verified | Continue other checks | Continue other checks |
| Absent (no pqSig) | Continue other checks, report absence | Reject |
| Refuted (present, invalid signature) | Reject | Reject |
| Unverifiable (present, missing or unrecognized key/scheme) | Reject under conservative local policy | Reject |

Before the recommended live cutoff, absence alone does not fail the PQ policy. Cutoff comparison uses verifier time, not attestedAt. Unknown classical identifiers do not select a fallback preimage. A known trust-profile identifier is a relabelled artifact and is refused; the other artifact's PQ identifier is unverifiable. v1 remains out of scope.

The six machine-readable verdicts cover signature, condition hashes, counts, freshness, expiry and post-quantum signature. Even an unrecognized classical key does not prevent checks 2–4. Historical freshness has no maximum age. Live mode uses a 120-second maximum for each result's block timestamp (or issuance time as a weaker fallback) and zero skew. Future block times are rejected in live mode as a local policy. Check 4 evaluates expiry against the mode's clock after checking the issuance cap. The independent expiry check rejects after the deadline; the separate application reference has an exclusive deadline and also rejects before issuance. A historical match is a match at the recorded order time, not authorization today.

The issuer's [published key binding](https://insumermodel.com/.well-known/pq-key-binding.json) declares a Base block timestamp of **2026-09-01T23:30:53.000Z**, distinct from its statement issuance time and the live policy cutoff. [binding.json](binding.json) records the issuer-published metadata, and the replay compares the signed issuance timestamp with that anchor date. At or after the published anchor, the binding had been published according to the snapshot. Before it, the snapshot alone cannot establish that PQ signing was already available. This is a date comparison, not proof that the attestation existed then. A missing PQ signature cannot independently establish historical existence after classical-key compromise; independently timestamped evidence is needed. Binding signatures, digest and on-chain transaction are not independently validated in this offline example.

The output is a v2 fixture demonstration, not a production verifier or certification. General JSON canonicalization, JWTs, wallet ownership, live chain-state verification, Check 5 Merkle proofs, live key discovery and trust, independently authenticated order binding and settlement remain outside scope.

## Fixture provenance

The snapshot includes response.data from [public vector 12-pq-companion-v2](https://insumermodel.com/.well-known/state-attestation-test-vectors.json) and the two relevant [public keys](https://insumermodel.com/.well-known/jwks.json). The order and its timestamp are synthetic. The reference is checked against the fixture during each run.

## Live-source evidence

[Real signed acceptance and refusal cases with archived keys, Base anchor comparison and application order references](live/README.md).

[Separate wallet authentication evidence](wallet-auth/)

<sub>Image from [InsumerAPI on GitHub](https://github.com/insumerapi). Independent lab work. No endorsement implied.</sub>

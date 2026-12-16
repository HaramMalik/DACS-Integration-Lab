# Referencing an InsumerAPI attestation from an order

Can a reviewer tell whether an attestation covered the time of an order without copying its full contents into an order receipt? This offline example checks one historical public fixture against a synthetic order. It proposes an application-level reference for DACS implementers. It defines no new DACS fields.

From the lab root, run with Node.js 24.24.0 and its built-in ML-DSA-65 support.

```sh
node examples/insumerapi/verify.mjs
```

[47 expected outcomes](results.txt) · [Replay code](verify.mjs) · [Order reference](reference.json) · [Public test inputs](inputs.json)

## Scope and reference binding

This offline example supports only `insumer-attest-v2`. The classical `kid` in reference.json must match the response because it selects the signing input used to derive the digest. A v1 response requires different serialization and is rejected here.

Section 12 Check 2 recomputes the SHA-256 digest of each canonical evaluated condition and checks the 0x-prefixed value. Check 2a recounts true and false results. Both unsigned counts may be absent. A partial or inconsistent pair fails. This example stops at the first failure and does not implement independent production verdict reporting.

For a live verifier, resolve trusted keys by identifier using the [issuer JWKS](https://api.insumermodel.com/v1/jwks) and validate the [post-quantum key binding](https://insumermodel.com/.well-known/pq-key-binding.json). Those network operations are outside this example.

## Evidence a reviewer needs

1. Keep the complete signed issuer response in an access-controlled evidence store. Resolve it by issuer, attestation ID, classical key ID and digest. This single-issuer example fixes the issuer to InsumerAPI. Preserve the original expiry with the response. This example reads the complete response.data object from the public vector in inputs.json. No external storage is contacted.
2. Verify both signatures against trusted issuer keys before accepting the reference. This example uses ES256 and ML-DSA-65 with bundled public keys. These demonstrate consistency and do not establish independent key trust.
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

38 checks exercise the token-balance fixture and variations. Five standalone cases test condition hashes independently of signature verification. Four isolated policy checks use synthetic results, including delegation. A signed delegation replay remains untested. The example does not implement general JSON canonicalization, wallet ownership, live chain freshness, full condition validation or a settlement decision.

## Fixture provenance

The snapshot includes response.data from [public vector 12-pq-companion-v2](https://insumermodel.com/.well-known/state-attestation-test-vectors.json) and the two relevant [public keys](https://insumermodel.com/.well-known/jwks.json). The order and its timestamp are synthetic. The reference is checked against the fixture during each run.

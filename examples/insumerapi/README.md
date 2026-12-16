# Referencing an InsumerAPI attestation from an order

Can a reviewer tell whether an attestation covered the time of an order without copying its full contents into an order receipt? This offline example checks one historical public fixture against a synthetic order. It proposes an application-level reference for DACS implementers. It defines no new DACS fields.

From the lab root, run with Node.js 24.24.0 and its built-in ML-DSA-65 support.

```sh
node examples/insumerapi/verify.mjs
```

[34 expected outcomes](results.txt) · [Replay code](verify.mjs) · [Order reference](reference.json) · [Public test inputs](inputs.json)

## Evidence a reviewer needs

1. Keep the complete signed issuer response in an access-controlled evidence store. Resolve it by issuer, attestation ID and digest. Preserve the original expiry with the response. This example reads the complete response.data object from the public vector in inputs.json. No external storage is contacted.
2. Verify both signatures against trusted issuer keys before accepting the reference. This example uses ES256 and ML-DSA-65 with bundled public keys. These demonstrate consistency and do not establish independent key trust.
3. Apply expiry checks, then match the synthetic order ID, issuer attestation ID and SHA-256 digest of the domain-prefixed classical v2 signing input. The issuer does not sign the order ID. A live application must authenticate the order binding separately.
4. Compare the order time with the effective interval. The reference's until field is an exclusive Unix millisecond deadline. It may shorten the interval but cannot extend it. A digest alone cannot authenticate the response.

## Boundary cases

| Case | Decision |
|---|---|
| Expiry extends past the issuance limit by 1 ms, even with an order inside the original interval | Reject the attestation as tampered |
| Issuer expiry is earlier than the reference deadline | Reject the stale reference |
| Reference and issuer use the earlier deadline | Accept only while the order is in range |
| Any signed result indicates ERC-7710 delegation | Use the five-minute limit instead of the 30-minute default |

The [State Attestation Specification, §12 Check 4](https://insumermodel.com/state-attestation-spec/) describes the issuance limits. This example uses zero skew and rejects equality at the deadline, a stricter local policy. It accepts UTC timestamps with seconds or three fractional digits.

30 checks exercise the token-balance fixture and variations. Four isolated policy checks use synthetic results, including delegation. A signed delegation replay remains untested. The example does not implement general JSON canonicalization, wallet ownership, live chain freshness, full condition validation or a settlement decision.

## Fixture provenance

The snapshot includes response.data from [public vector 12-pq-companion-v2](https://insumermodel.com/.well-known/state-attestation-test-vectors.json) and the two relevant [public keys](https://insumermodel.com/.well-known/jwks.json). The order and its timestamp are synthetic. The reference is checked against the fixture during each run.

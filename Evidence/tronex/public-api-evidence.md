# Tronex API examples: offline DACS replay

This test uses the **published documentation examples** for `POST /api/v1/cost` and `POST /api/v1/buyenergy` on the [Tronex Energy API page](https://tronxenergy.com/api). [The fixture](public-api-samples.json) preserves the documented fields and converts the non-JSON ellipses for `price` and `summa` to null. The shortened transaction hash is unchanged. No Tronex API request was sent.

| Evidence checked | Lab result |
| --- | --- |
| Estimated Energy requirement and rental request | The target wallet and 65,000 Energy match; the sample rental term is one hour. This is an Energy estimate, not a priced quote or proof of approval. |
| Payment | Unverified: there is no booked debit record. |
| Delivery | Unverified: the order is pending and its shortened hash cannot be checked on-chain. |

**5/5 offline checks passed.** DACS Lab matched the public samples, detected a changed wallet and changed quantity in separate synthetic controls, verified a signed findings receipt, and rejected a false payment claim inserted after signing. The signature protects the Lab findings from alteration; it does not turn documentation into proof of a live order.

## Reproduce

Run from this directory with Python 3 and OpenSSL 3. The existing Lab verifier supplies the encoding, digest, and signature helpers.

```sh
helper_dir="$(mktemp -d)"
curl -fsSL https://raw.githubusercontent.com/HaramMalik/DACS-Integration-Lab/5dd3331b2e6107a6514feb589c3ddf79ca547668/Evidence/exact-version-receipts/verify.py -o "$helper_dir/verify.py"
PYTHONPATH="$helper_dir" python3 -B public-api-replay.py
rm -rf "$helper_dir"
```

See the [before-and-after walkthrough](public-chain-demo.md) and [synthetic reconciliation replay](README.md) for the proposed end-to-end flow.

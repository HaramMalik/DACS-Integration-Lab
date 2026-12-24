# Tronex Energy rental reconciliation: offline evidence replay

**12/12 offline checks passed.** This independent Lab exercise models the workflow in the [Tronex Energy API documentation](https://tronxenergy.com/api). Completed orders, approval and debit records, and chain observations are synthetic. One negative control uses the pending status and shortened transaction hash from the public example. No customer data, private credentials, live order, or blockchain transaction was used. This is not a production integration or an endorsement by Tronex.

## What the replay demonstrates

A signed test receipt binds the approved rental to the quote, booked debit and delivery observation for the same order. The checks detect missing, pending or mismatched debits, quotes outside approval, a wrong wallet, insufficient Energy, unverified resource quantity or duration, and receipt changes after signing. The verifier does not query TRON or independently measure Energy or duration; those observations are fixture inputs. Staked TRX alone is not treated as the delivered Energy amount.

## Reproduce

From this directory, with Python 3 and OpenSSL 3:

```sh
helper_dir="$(mktemp -d)"
curl -fsSL https://raw.githubusercontent.com/HaramMalik/DACS-Integration-Lab/5dd3331b2e6107a6514feb589c3ddf79ca547668/Evidence/exact-version-receipts/verify.py -o "$helper_dir/verify.py"
PYTHONPATH="$helper_dir" python3 -B replay.py
rm -rf "$helper_dir"
```

The replay uses the existing Lab verifier's encoding, hashing and OpenSSL helpers. Test keys are created in a temporary directory and removed on exit. The replay itself does not need network access after the helper is present.

## Next validation

Compare against one authorized staging order or one redacted completed rental with approved terms, order ID, exact booked debit and full TRON delegation hash. If Energy quantity or rental duration matters to the decision, include the corresponding observation. Compare the signed receipt with the evidence already available before claiming any operational benefit.

# Council of AI USDT coverage preview | exact-version receipt replay

This is a **read-only check of the public preview plus two synthetic deliveries**. It is not a test of Council's delivery service or evidence that Council delivered or sold an archive.

Run from this directory with Python 3 and OpenSSL 3:

```sh
python3 council_case.py
```

The script makes a single GET to the [free public USDT preview](https://councilof.ai/api/coverage-evidence?asset=tether&preview=1). It checks the returned version and canonical digest against the [pinned public reference](council-preview.json); a changed reference stops the run before replay. The request uses no credentials or payment and does not follow redirects.

Both receipts sign the same public reference for context. The requested fixture v2 closes the synthetic request; the older fixture v1 gets an authentic receipt but leaves that request open. These v1/v2 labels identify only test files, not Council releases. The synthetic ZIP's exact-byte SHA-256, manifest digest, and Council's canonical reference digest are distinct fields. The test receiver uses a disposable key.

No Council archive, private data, customer workflow, payments, or production integration was used. The canonical digest describes the preview's reference as published by Council; it is not used as proof of archive delivery. Next step for an agreed pilot: run the same acceptance criteria on one Council-owned test workflow, using mutually agreed release records and receiver keys.

# Exact-version evidence-pack receipts
**Open-source reference · Synthetic data only**

## Scope and acceptance
Use one synthetic evidence-pack workflow. In both cases the request is for v2. The receiver signs a receipt for the delivery it actually observes:
- **Correct release:** v2 archive + v2 receipt. Independent verification confirms receipt and closes the v2 request.
- **Previous release:** v1 archive + v1 receipt. The v1 receipt is valid, but does not close the v2 request.

Use SHA-256 of the final downloaded ZIP bytes as the primary fingerprint. Record the raw manifest's SHA-256 separately where a manifest exists; it never substitutes for the archive fingerprint. The demo includes a manifest in each archive. Supplemental negative controls cover changed archive, mislabeling by presenting an older archive under the v2 receipt, modified receipt, swapped signature, wrong delivery context and a manifest fingerprint mismatch.

## Receipt fields
Schema/context, pack ID, delivery ID, requested and received versions, final archive SHA-256, optional separately identified manifest SHA-256, receipt timestamp (fixture only here), receiver key ID, scope = receipt-only, and synthetic marker. A detached Ed25519 signature uses a disposable test key. The signer is a test receiver, not a real organization or buyer.

## Independent verification
From this directory, run `python3 verify.py` with Python 3 and OpenSSL 3 (no network or packages required). Verify each signature over the exact receipt bytes with the supplied test public key. Match the receipt to the expected request and delivery ID. Recompute SHA-256 from the unmodified ZIP, match it to the signed receipt and the expected release list, and verify the manifest digest and listed file digest separately. Then evaluate request fulfillment independently of signature validity. See [TEST-RESULTS.txt](TEST-RESULTS.txt) for the executed outcomes. For a shared pilot, confirm the expected release catalog and receiver public-key fingerprint with each party over an agreed channel before verification; don't let the archive or receipt establish its own trust.

## Boundaries
No real report, customer data, credentials, payment, or production service was used. The test key has no authority outside these fixtures.

The receipt evidences the test receiver's signed acknowledgement of exact bytes. It does not evidence purchase, payment, accuracy, certification, endorsement or production deployment. This is a standalone DACS-oriented pilot example, not a standards-conformance certification.


# DACS Lab preflight using Council’s public kit

This is a reproducible **DACS Integration Lab preflight**, not a joint Council test, live run, or endorsement. The exact [public Council ZIP](https://huggingface.co/datasets/csoai/gspc-board/resolve/7f3225fb972ed87c0c8ce7d00a03a62e5072acdb/examples/release-record-replay-v1/release-record-replay-kit.zip) was used as the local v2 fixture. The v1 control came from the Lab, not Council. The Lab generated and used a disposable Ed25519 receiver test key; Council did not sign the receipts. No code in Council’s ZIP was run.

## Result

**11/11 checks passed.** The ZIP, raw manifest, and 13 listed files matched; a signed receipt for the exact ZIP fulfilled the local v2 request; a valid receipt for the Lab’s synthetic v1 left that request open. Altered bytes, a mismatched manifest, invalid signatures, and a receipt used outside its request context were rejected. See [full results](RESULTS.txt) and the [signed receipt samples and public test key](signed-receipts.json).

| Input | SHA-256 |
| --- | --- |
| Council ZIP | `76a0342ff59fc20b885c15955d6d6c113425a77f0475374785a89c816307f0ce` |
| Raw `DELIVERY_MANIFEST.json` | `6f957e8f0a094cf3be5bc0f4667da98e6dbd9981ec4aa21f39975cd7ecf814a8` |

## Reproduce offline

Download the pinned Council ZIP directly from Council’s link above and leave it zipped. With Python 3 and OpenSSL 3 installed, run from this folder, with an output directory that does not yet exist:

```sh
python3 -B council_preflight.py /path/to/release-record-replay-kit.zip ./replay-output
```

The [runner](council_preflight.py) uses the [pinned Lab verifier](https://github.com/HaramMalik/DACS-Integration-Lab/blob/5dd3331b2e6107a6514feb589c3ddf79ca547668/Evidence/exact-version-receipts/verify.py), included here as an exact copy (Git blob `dd3156335ece2913b1cd2418f69b7bcfe567bc7b`). It adapts the manifest layout only. Expect the same verdicts, but new local signatures, timestamps, and key fingerprint. The runner does not extract the Council ZIP or execute its files.

To verify the archived signatures rather than the newly generated signatures, write `public_key_pem` to a PEM file, write the selected sample’s `receipt_utf8` to a file as exact UTF-8 bytes (preserve its trailing newline), and base64-decode `signature_base64` to a binary signature file. Then use:

```sh
openssl pkeyutl -verify -pubin -inkey receiver-public.pem -rawin -in receipt.json -sigfile receipt.sig
```

A valid signature identifies the Lab test key, not Council’s authorship or production delivery. A joint comparison still requires agreed test fixtures, an independent reviewer, a mutually agreed disposable test-key fingerprint, and retention terms before any private exchange. The Council archive and private key are not included here.

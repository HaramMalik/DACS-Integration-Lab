# Verify the exact file an AI agent received

A delivery service can say “sent” without showing whether the recipient got the requested version. This runnable DACS Lab demo checks a signed receipt against the exact ZIP bytes and the manifest inside it.

## 30-second walkthrough

| What the Lab receives | What the verifier reports |
| --- | --- |
| Exact pinned Council ZIP, labeled v2 for this local test | `REQUEST_FULFILLED` |
| Older synthetic v1 with its own valid receipt | `OLDER_VERSION_REQUEST_OPEN` |
| Correct ZIP plus an additional byte | `ARCHIVE_DIGEST_MISMATCH` |

All **11 checks passed** in the [pinned Lab run](https://github.com/HaramMalik/DACS-Integration-Lab/blob/8fdc1e6ac48fcef79ef8a5502d6b8a3de1dd98e7/Evidence/council-kit-preflight/README.md). The Lab signed its test receipts; Council did not. This is not a joint Council run, endorsement, or production deployment.

## Try it

1. Download the [pinned public Council ZIP](https://huggingface.co/datasets/csoai/gspc-board/resolve/7f3225fb972ed87c0c8ce7d00a03a62e5072acdb/examples/release-record-replay-v1/release-record-replay-kit.zip). Leave it zipped. The Lab checks the ZIP fingerprint before inspecting it; it does not execute any Council scripts.
2. From a local checkout of the Lab, run the following with Python 3 and OpenSSL 3. Use an output folder that does not already exist.

```sh
cd Evidence/council-kit-preflight
python3 -B council_preflight.py /path/to/release-record-replay-kit.zip ./replay-output
```

The [full results and signed samples](https://github.com/HaramMalik/DACS-Integration-Lab/blob/8fdc1e6ac48fcef79ef8a5502d6b8a3de1dd98e7/Evidence/council-kit-preflight/README.md) are public. A new run produces fresh Lab-only signatures and the same verdicts. The Council ZIP and private signing key are not distributed by the Lab.

**Applying this to a real workflow?** [Request a private DACS integration](mailto:malik@kynesys.xyz?subject=DACS%20integration%20request%20%5BGitHub%5D). Please don’t send credentials or customer records.

# Verify the exact file an AI agent received

A delivery service can say “sent” without showing whether the recipient got the requested version. This DACS Lab example checks a signed receipt against the exact ZIP bytes and the manifest inside it.

## 30-second walkthrough

| What the Lab receives | What the verifier reports |
| --- | --- |
| Exact pinned Council ZIP, labeled v2 for this local test | `REQUEST_FULFILLED` |
| Older synthetic v1 with its own valid receipt | `OLDER_VERSION_REQUEST_OPEN` |
| Correct ZIP plus an additional byte | `ARCHIVE_DIGEST_MISMATCH` |

All **11 checks passed** in the [pinned Lab run](RESULTS.txt). The Lab signed its test receipts; Council did not. This is not a joint Council run, endorsement, or production deployment.

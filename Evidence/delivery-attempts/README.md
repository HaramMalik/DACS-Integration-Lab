# DACS Integration Lab · Which delivery did the receiver acknowledge?

**15 of 15 expected outcomes reproduced** · Controlled offline study · Synthetic report

A report is sent twice after a timeout. Both attempts carry the same bytes. A signed acknowledgment for **B** cannot confirm **A**, even though every file digest matches. A reviewer needs a reference shared by both sides for that specific attempt.

[Inspect signed records and public test keys](Records.md) · [Path A digest reference](https://defaultverifier.com/demo/sar-402) · [Evidence index](../README.md)

## Three cases to review first

| Question | Finding |
| --- | --- |
| Can the same content have different bytes? | Yes. Case 3 changes formatting and key order. The content digest stays the same. |
| Can the same bytes belong to different attempts? | Yes. Case 4 matches the report but identifies B. Case 5 omits the attempt and stays ambiguous. |
| What if two signed claims disagree? | Cases 10 and 11 flag the conflict in either order. Case 14 isolates a disagreement over bytes even though the canonical content matches. |

## Results for attempt A

Each row is a separate review. The inputs refer to receiver claims in the [signed record sheet](Records.md). A passing test means the observed result matched the expected decision, including rejection and uncertainty.

| Case | Signed inputs | Observed verdict | Reason |
| ---: | --- | --- | --- |
| 1 | None | `UNKNOWN` | No receiver statement. |
| 2 | `a` | `EXACT_BYTES` | One matching acknowledgment. |
| 3 | `pretty` | `EQUIVALENT_OBJECT_ONLY` | Same content, different byte representation. |
| 4 | `b` | `OTHER_ATTEMPT` | The matching bytes belong to B. |
| 5 | `noId` | `AMBIGUOUS` | The signed claim lacks an attempt reference. |
| 6 | `changed` | `CONTENT_MISMATCH` | The receiver identifies a different report. |
| 7 | `stale` | `INCONSISTENT_DIGEST` | The embedded digest disagrees with the received content. |
| 8 | `edited` | `UNVERIFIED` | The attempt was changed after signing. |
| 9 | `outside` | `UNVERIFIED` | The signer is outside the trusted test key set. |
| 10 | `a`, `changed` | `CONFLICT` | Two valid claims report different bytes for A. |
| 11 | `changed`, `a` | `CONFLICT` | Reversing the claims leaves the conflict intact. |
| 12 | `a`, `a` | `EXACT_BYTES` | Repeating the same claim adds no new evidence. |
| 13 | `a`, `b` | `EXACT_BYTES` | A and B are distinct. Only A counts here. |
| 14 | `a`, `pretty` | `CONFLICT` | Two claims disagree on bytes for A despite equal content. |
| 15 | `a`, `edited` | `UNVERIFIED` | One invalid signature triggers review of the entire set. |

## What a reviewer can establish

A Python sender signed the dispatch records. A Node.js receiver signed observations using a separate test key. A separate Python reader checked the exported records and reproduced the verdicts. All three were operated by the Lab. The receiver records model observations in memory. There was no external network transaction.

Both sides bind the order, intended receiver, attempt reference and two digests. The reference is a Lab assumption. The test uses the published SAR-402 Path A content digest method for flat string objects. It makes no assumptions about how a provider allocates receipt IDs on retries.

The signatures show what a test key signed. A receiver statement alone cannot establish actual receipt, customer acceptance or fulfillment. Acceptance needs a decision by the authorized party. Fulfillment must be assessed against the original terms.

**Open interoperability question** — Can an independent sender distinguish two attempts for identical content using a reference that the receiver can also sign? A joint test would require separately issued records and independently trusted keys.

This study covers a modeled workflow. It establishes no customer incident, production deployment, certification or endorsement.

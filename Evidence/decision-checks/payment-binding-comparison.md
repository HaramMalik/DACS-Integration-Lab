# Can a released verdict be used for this order?

**DACS Integration Lab · Independent study · 31 December 2026**

The upstream checker returned **released** for all nine sample records. Only **b01** matched its challenge under section 3.8, item 5. The DACS Integration Lab runner reproduced those nine decisions and all six outcomes in our separate signed study.

**For a payment team.** A retry can carry the same challenge ID, realm and amount while the order changes. The Lab's second case keeps units at 10 and switches from order A to B. The digest mismatch catches the change. In contrast, a matching request that was already used raises a separate replay question. Keep release, request matching and prior use as separate findings.

## Six signed Lab cases

[Inputs, disposable public keys and original results](verdict-retry.md) · [Offline comparison runner](compare-binding.mjs)

| Signed scenario | Expected | Recomputed |
|---|---|---|
| Same challenge and unused request | BOUND | BOUND |
| Same amount, different order | OTHER_REQUEST | OTHER_REQUEST |
| Different realm | OTHER_CHALLENGE | OTHER_CHALLENGE |
| Already consumed | REPLAY | REPLAY |
| Missing second record | UNRESOLVED | UNRESOLVED |
| Edited after signing | INVALID_SIGNATURE | INVALID_SIGNATURE |

Both signing roles were operated by the Lab. The runner verifies the supplied signatures, including the deliberately invalid one. The consumed flag is a synthetic snapshot. These simplified records do not implement the upstream wire format.

## Nine published challenge and verdict pairs

[Upstream fixtures and checker](https://github.com/diggertydog/verdict-record-test-vectors/tree/901bb14508fe1b61c09d5170b366b6d4647a2b2f/examples/payment-binding-01) · [Payment verdict intent draft, revision 01](https://datatracker.ietf.org/doc/html/draft-wright-payment-verdict-intent-01#section-3.7)

| Pair | Test condition | Upstream item 5 | Lab item 5 |
|---|---|---|---|
| b01 | Matching request | Holds | Holds |
| b02 | Different amount in the referenced request | Fails | Fails |
| b03 | Missing request digest | Fails | Fails |
| b04 | Uppercase digest | Fails | Fails |
| b05 | Extra binding field | Fails | Fails |
| b06 | Different challenge ID | Fails | Fails |
| b07 | Missing payment_challenge | Fails | Fails |
| b08 | Earlier verdict record version | Fails | Fails |
| b09 | Noncanonical request bytes | Fails | Fails |

The common finding is that ID and realm alone cannot establish a match. Upstream b02 changes the amount. Our second case shows why adding the amount to that comparison still leaves a gap. The upstream checker evaluates release separately. The Lab independently recomputes only item 5 for these nine flat requests. The upstream cases do not test our replay flag, missing record or signature mutation.

## Reproduce offline after checkout

Use Python 3 and Node.js 24. From a clean directory, clone the two public repositories with LF line endings.

```sh
git clone -c core.autocrlf=false https://github.com/HaramMalik/DACS-Integration-Lab.git lab
git -C lab checkout --detach 2c8655791590c02ae488fa0b215a43e95c1754f3
git clone -c core.autocrlf=false https://github.com/diggertydog/verdict-record-test-vectors.git vectors
git -C vectors checkout --detach 901bb14508fe1b61c09d5170b366b6d4647a2b2f
python3 vectors/examples/payment-binding-01/check.py
node lab/Evidence/decision-checks/compare-binding.mjs vectors
```

The first command after checkout prints nine release and binding decisions. The second checks the input file hashes, recomputes six Lab results and compares nine binding decisions with the recorded upstream outcomes. Compare both outputs by case ID. No credentials or live payment calls are needed.

## Where Demos Network could help

For teams integrating payment verification, a proposed Demos Network role is to connect the original request, the verdict and the application's final action in a reviewable DACS evidence record. A team could start with one sanitized retry and check whether an independent reviewer can distinguish a changed order from a repeated submission.

This study covers synthetic inputs only. It establishes no production integration, settlement, certification, endorsement or partnership. Sencor remains neutral between payment systems.

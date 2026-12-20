<a href="https://github.com/resend"><img align="right" src="https://avatars.githubusercontent.com/u/109384852?v=4" width="72" alt="Resend GitHub profile"></a>

# Resend evidence · Should an agent retry an order confirmation?

A worker restarts 25 hours after a timeout. If it already has a trusted acceptance ID for that order and exact request, it can display the previous result. Without that record, this policy pauses for reconciliation before sending anything else.

[Resend documents a 24-hour idempotency window](https://resend.com/docs/dashboard/emails/idempotency-keys). The decisions below are an independent application policy. They do not predict the provider’s response.

| Synthetic history | Decision |
| --- | --- |
| Identical retry after 60 seconds | Eligible with the same key |
| Unknown outcome at 24 or 25 hours | Hold for reconciliation |
| Matching acceptance ID after 25 hours | Reuse the recorded result |
| Different order, key or payload | Hold even inside the window |
| Missing field or invalid elapsed time without a receipt | Hold |

## Replay all 11 cases

From the repository root with Python 3.10 or later:

```sh
python3 Evidence/resend/replay.py
python3 -m unittest discover -s tests -p test_resend_review.py -v
```

[Inputs and decisions](replay.py) · [Regression test](../../tests/test_resend_review.py)

## Verification limits

The replay assumes a trusted local record, an acceptance ID tied to that record and exact payload identity represented by synthetic labels. The clock starts at the first attempt. Eligibility is a review result, never an instruction to send. A real worker must account for network latency and clock skew before dispatch. No external requests, mail, live DACS integration or Demos transactions. Acceptance alone cannot prove delivery.

For a [DACS](https://github.com/DACS-Agent-commerce/DACS-Standard) pilot, compare two reviewers’ decisions and elapsed review time on a redacted timeout record. Keep message content and recipient details private.

<sub>Image from [Resend on GitHub](https://github.com/resend). Independent lab work. No endorsement implied.</sub>

# Resend evidence · Should an agent retry an order confirmation?

A worker restarts 25 hours after a timeout. If it already has a trusted acceptance ID for that order and exact request, it can display the previous result. Without that record, this policy pauses for reconciliation before sending anything else.

The replay assumes a trusted local record, an acceptance ID tied to that record and exact payload identity represented by synthetic labels. The clock starts at the first attempt. Eligibility is a review result, never an instruction to send. A real worker must account for network latency and clock skew before dispatch. No external requests, mail, live DACS integration or Demos transactions. Acceptance alone cannot prove delivery.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action.

| Synthetic history | Decision |
| --- | --- |
| Identical retry after 60 seconds | Eligible with the same key |
| Unknown outcome at 24 or 25 hours | Hold for reconciliation |
| Matching acceptance ID after 25 hours | Reuse the recorded result |
| Different order, key or payload | Hold even inside the window |
| Missing field or invalid elapsed time without a receipt | Hold |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

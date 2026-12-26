# Modern Treasury · payment order evidence

**Can a finance agent demonstrate which payout instruction corresponds to a completed payment order when two amounts match?**

A reviewer expects a specific payment order and payout instruction for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://docs.moderntreasury.com/platform/reference/payment-order-object)

| Synthetic observation | Review result |
| --- | --- |
| Same request, payment order and payout instruction, state **completed** | Matched observation |
| Same references, state **processing** | Unconfirmed |
| Different request | Different request |
| Different payment order | Different payment order |
| Different payout instruction | Different payout instruction |
| Missing payout instruction | Incomplete |
| Unknown state | Unconfirmed |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

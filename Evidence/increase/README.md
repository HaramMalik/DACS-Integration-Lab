# Increase · ACH transfer evidence

**If two transfers have the same amount, how does an agent trace a return to the correct payment instruction?**

A reviewer expects a specific ACH transfer and payment instruction for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://increase.com/documentation/api/ach-transfers)

| Synthetic observation | Review result |
| --- | --- |
| Same request, ACH transfer and payment instruction, state **return reported** | Matched observation |
| Same references, state **submitted** | Unconfirmed |
| Different request | Different request |
| Different ACH transfer | Different ACH transfer |
| Different payment instruction | Different payment instruction |
| Missing payment instruction | Incomplete |
| Unknown state | Unconfirmed |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

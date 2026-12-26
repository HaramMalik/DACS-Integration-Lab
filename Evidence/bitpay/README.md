# BitPay · invoice evidence

**If two equal invoices are paid but only one is confirmed, which order can an agent mark as confirmed?**

A reviewer expects a specific invoice and merchant order for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://developer.bitpay.com/docs/invoice-webhooks)

| Synthetic observation | Review result |
| --- | --- |
| Same request, invoice and merchant order, state **confirmed** | Matched observation |
| Same references, state **paid** | Unconfirmed |
| Different request | Different request |
| Different invoice | Different invoice |
| Different merchant order | Different merchant order |
| Missing merchant order | Incomplete |
| Unknown state | Unconfirmed |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

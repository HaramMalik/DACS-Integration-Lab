# Finix · transfer evidence

**If two transfers update out of order, can an agent close only the merchant order tied to the successful transfer?**

A reviewer expects a specific transfer and merchant order for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://docs.finix.com/additional-resources/developers/webhooks/webhook-events)

| Synthetic observation | Review result |
| --- | --- |
| Same request, transfer and merchant order, state **succeeded** | Matched observation |
| Same references, state **pending** | Unconfirmed |
| Different request | Different request |
| Different transfer | Different transfer |
| Different merchant order | Different merchant order |
| Missing merchant order | Incomplete |
| Unknown state | Unconfirmed |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

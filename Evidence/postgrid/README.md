# PostGrid · tracking number evidence

**When two certified letters go to one address, can a reviewer trace a carrier update to the correct mail order?**

A reviewer expects a specific tracking number and mail order for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://guides.postgrid.com/print-and-mail/api/tracking-your-orders-using-the-api/carrier-tracking-2/)

| Synthetic observation | Review result |
| --- | --- |
| Same request, tracking number and mail order, state **delivery reported** | Matched observation |
| Same references, state **assigned** | Unconfirmed |
| Different request | Different request |
| Different tracking number | Different tracking number |
| Different mail order | Different mail order |
| Missing mail order | Incomplete |
| Unknown state | Unconfirmed |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

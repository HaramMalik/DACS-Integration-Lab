# Lithic · clearing event evidence

**When one authorization has multiple clearing events, can an agent attach the right event to each part of the purchase?**

A reviewer expects a specific clearing event and authorization for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://docs.lithic.com/reference/postsimulateclearing)

| Synthetic observation | Review result |
| --- | --- |
| Same request, clearing event and authorization, state **cleared** | Matched observation |
| Same references, state **authorized** | Unconfirmed |
| Different request | Different request |
| Different clearing event | Different clearing event |
| Different authorization | Different authorization |
| Missing authorization | Incomplete |
| Unknown state | Unconfirmed |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

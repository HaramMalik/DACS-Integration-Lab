# Brevo · transactional message evidence

**When many events reach one webhook, can an agent trace delivery to the right message and recipient without relying on the webhook ID alone?**

A reviewer expects a specific transactional message and recipient for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://developers.brevo.com/docs/transactional-webhooks)

| Synthetic observation | Review result |
| --- | --- |
| Same request, transactional message and recipient, state **delivery reported** | Matched observation |
| Same references, state **sent** | Unconfirmed |
| Different request | Different request |
| Different transactional message | Different transactional message |
| Different recipient | Different recipient |
| Missing recipient | Incomplete |
| Unknown state | Unconfirmed |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

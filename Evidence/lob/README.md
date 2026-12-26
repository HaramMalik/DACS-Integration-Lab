# Lob · letter evidence

**When an agent mails two letters to one destination, can it tell which letter a later tracking event belongs to?**

A reviewer expects a specific letter and mailing request for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://www.lob.com/blog/what-you-can-do-with-lob-webhooks)

| Synthetic observation | Review result |
| --- | --- |
| Same request, letter and mailing request, state **delivery reported** | Matched observation |
| Same references, state **mailed** | Unconfirmed |
| Different request | Different request |
| Different letter | Different letter |
| Different mailing request | Different mailing request |
| Missing mailing request | Incomplete |
| Unknown state | Unconfirmed |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

# Courier · message evidence

**If an agent sends two notifications to one customer, can a reviewer tell which message actually has a delivery record?**

A reviewer expects a specific message and recipient for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://www.courier.com/guides/ai-notifications/chapter-4-prompting-an-agent-to-build-notifications)

| Synthetic observation | Review result |
| --- | --- |
| Same request, message and recipient, state **delivery reported** | Matched observation |
| Same references, state **queued** | Unconfirmed |
| Different request | Different request |
| Different message | Different message |
| Different recipient | Different recipient |
| Missing recipient | Incomplete |
| Unknown state | Unconfirmed |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

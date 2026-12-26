# Knock · workflow message evidence

**Could a delivery update on one channel make an agent close a different channel’s pending message?**

A reviewer expects a specific workflow message and channel for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://docs.knock.app/send-notifications/message-statuses)

| Synthetic observation | Review result |
| --- | --- |
| Same request, workflow message and channel, state **delivery reported** | Matched observation |
| Same references, state **sent** | Unconfirmed |
| Different request | Different request |
| Different workflow message | Different workflow message |
| Different channel | Different channel |
| Missing channel | Incomplete |
| Unknown state | Unconfirmed |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

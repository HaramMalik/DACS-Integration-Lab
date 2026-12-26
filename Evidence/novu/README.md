# Novu · notification transaction evidence

**When one workflow fans out to two subscribers, can a support agent show which subscriber has delivery evidence?**

A reviewer expects a specific notification transaction and subscriber for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://docs.novu.co/platform/concepts/notification-event)

| Synthetic observation | Review result |
| --- | --- |
| Same request, notification transaction and subscriber, state **delivery reported** | Matched observation |
| Same references, state **triggered** | Unconfirmed |
| Different request | Different request |
| Different notification transaction | Different notification transaction |
| Different subscriber | Different subscriber |
| Missing subscriber | Incomplete |
| Unknown state | Unconfirmed |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

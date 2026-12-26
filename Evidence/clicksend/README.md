# ClickSend · SMS message evidence

**If an agent submits two texts, can it show which message has a delivery receipt instead of relying on the batch response?**

A reviewer expects a specific SMS message and recipient for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://developers.clicksend.com/docs/messaging/sms/other/view-specific-sms-receipt)

| Synthetic observation | Review result |
| --- | --- |
| Same request, SMS message and recipient, state **delivery reported** | Matched observation |
| Same references, state **submitted** | Unconfirmed |
| Different request | Different request |
| Different SMS message | Different SMS message |
| Different recipient | Different recipient |
| Missing recipient | Incomplete |
| Unknown state | Unconfirmed |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

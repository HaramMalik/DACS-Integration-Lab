# Tango · line item evidence

**If one reward in a bulk order fails to arrive, can an agent isolate that line item before considering a resend?**

A reviewer expects a specific line item and reward recipient for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://developers.tangocard.com/docs/manage-line-items)

| Synthetic observation | Review result |
| --- | --- |
| Same request, line item and reward recipient, state **delivery reported** | Matched observation |
| Same references, state **issued** | Unconfirmed |
| Different request | Different request |
| Different line item | Different line item |
| Different reward recipient | Different reward recipient |
| Missing reward recipient | Incomplete |
| Unknown state | Unconfirmed |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

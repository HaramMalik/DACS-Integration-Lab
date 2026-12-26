# Tremendous · reward evidence

**How would an agent reviewing a multi-reward order show which recipient has a delivery record without exposing their email?**

A reviewer expects a specific reward and recipient for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://developers.tremendous.com/reference/rewards)

| Synthetic observation | Review result |
| --- | --- |
| Same request, reward and recipient, state **delivery reported** | Matched observation |
| Same references, state **created** | Unconfirmed |
| Different request | Different request |
| Different reward | Different reward |
| Different recipient | Different recipient |
| Missing recipient | Incomplete |
| Unknown state | Unconfirmed |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

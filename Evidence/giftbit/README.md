# Giftbit · reward evidence

**Could an agent distinguish creating a reward from getting delivery evidence for the intended recipient?**

A reviewer expects a specific reward and intended recipient for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://www.giftbit.com/developers/quick-start-guide)

| Synthetic observation | Review result |
| --- | --- |
| Same request, reward and intended recipient, state **delivery reported** | Matched observation |
| Same references, state **created** | Unconfirmed |
| Different request | Different request |
| Different reward | Different reward |
| Different intended recipient | Different intended recipient |
| Missing intended recipient | Incomplete |
| Unknown state | Unconfirmed |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

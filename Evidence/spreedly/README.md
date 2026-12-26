# Spreedly · capture evidence

**When two purchases have the same amount, can a reviewer show which authorization led to a successful capture?**

A reviewer expects a specific capture and authorization for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://developer.spreedly.com/reference/authorize-1)

| Synthetic observation | Review result |
| --- | --- |
| Same request, capture and authorization, state **capture succeeded** | Matched observation |
| Same references, state **authorized** | Unconfirmed |
| Different request | Different request |
| Different capture | Different capture |
| Different authorization | Different authorization |
| Missing authorization | Incomplete |
| Unknown state | Unconfirmed |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

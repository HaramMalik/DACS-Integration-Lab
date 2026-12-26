# Reloadly · top-up transaction evidence

**When two airtime top-ups have the same value, can an agent tell which recipient’s transaction succeeded?**

A reviewer expects a specific top-up transaction and recipient reference for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://www.reloadly.com/blog/how-does-the-get-top-up-status-endpoint-work/)

| Synthetic observation | Review result |
| --- | --- |
| Same request, top-up transaction and recipient reference, state **successful** | Matched observation |
| Same references, state **pending** | Unconfirmed |
| Different request | Different request |
| Different top-up transaction | Different top-up transaction |
| Different recipient reference | Different recipient reference |
| Missing recipient reference | Incomplete |
| Unknown state | Unconfirmed |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

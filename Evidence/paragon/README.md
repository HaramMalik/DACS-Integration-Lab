# Paragon · workflow execution evidence

**If a workflow is run again for a different connected user, can a reviewer trace the outcome to the right execution?**

A reviewer expects a specific workflow execution and connected user for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://docs.useparagon.com/apis/task-history)

| Synthetic observation | Review result |
| --- | --- |
| Same request, workflow execution and connected user, state **completed** | Matched observation |
| Same references, state **started** | Unconfirmed |
| Different request | Different request |
| Different workflow execution | Different workflow execution |
| Different connected user | Different connected user |
| Missing connected user | Incomplete |
| Unknown state | Unconfirmed |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

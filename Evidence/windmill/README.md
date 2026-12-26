# Windmill · sub-job evidence

**When an agent retries a flow, can a reviewer identify which parent run produced a successful sub-job?**

A reviewer expects a specific sub-job and parent flow for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://www.windmill.dev/docs/advanced/cli/job)

| Synthetic observation | Review result |
| --- | --- |
| Same request, sub-job and parent flow, state **success** | Matched observation |
| Same references, state **running** | Unconfirmed |
| Different request | Different request |
| Different sub-job | Different sub-job |
| Different parent flow | Different parent flow |
| Missing parent flow | Incomplete |
| Unknown state | Unconfirmed |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

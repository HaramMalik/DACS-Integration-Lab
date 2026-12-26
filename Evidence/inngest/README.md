# Inngest · function run evidence

**When one event starts multiple runs, how does a downstream agent know which run produced the result it needs?**

A reviewer expects a specific function run and triggering event for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://www.inngest.com/docs/examples/fetch-run-status-and-output)

| Synthetic observation | Review result |
| --- | --- |
| Same request, function run and triggering event, state **completed** | Matched observation |
| Same references, state **started** | Unconfirmed |
| Different request | Different request |
| Different function run | Different function run |
| Different triggering event | Different triggering event |
| Missing triggering event | Incomplete |
| Unknown state | Unconfirmed |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

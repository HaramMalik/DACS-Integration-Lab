# Shippo · tracking number evidence

**When an order has two shipments, can a reviewer tie a delivery update to the correct carrier and tracking number?**

A reviewer expects a specific tracking number and carrier for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://support.goshippo.com/hc/en-us/articles/6822822524827-Managing-your-Shipments-in-Shippo)

| Synthetic observation | Review result |
| --- | --- |
| Same request, tracking number and carrier, state **delivery reported** | Matched observation |
| Same references, state **in transit** | Unconfirmed |
| Different request | Different request |
| Different tracking number | Different tracking number |
| Different carrier | Different carrier |
| Missing carrier | Incomplete |
| Unknown state | Unconfirmed |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

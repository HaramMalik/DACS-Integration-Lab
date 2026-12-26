# EasyPost · tracker evidence

**If one order ships in two parcels, can an agent keep the second parcel open when only the first tracker reports delivery?**

A reviewer expects a specific tracker and shipment for the original request. Only the matching observation in the requested state passes this comparison. The field names and states are local labels, separate from the provider’s API schema.

Independent synthetic review. These decisions assume trusted inputs and do not establish a live provider action. [Product reference](https://docs.easypost.com/docs/trackers)

| Synthetic observation | Review result |
| --- | --- |
| Same request, tracker and shipment, state **delivery reported** | Matched observation |
| Same references, state **in transit** | Unconfirmed |
| Different request | Different request |
| Different tracker | Different tracker |
| Different shipment | Different shipment |
| Missing shipment | Incomplete |
| Unknown state | Unconfirmed |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

# Reviewing agent actions

22 synthetic profiles test seven scenarios each. The expected mapping is trusted. The examples show how to distinguish confirmed, unrelated and incomplete observations.

| System | Review question |
| --- | --- |
| [Novu](../novu/) | When one workflow fans out to two subscribers, can a support agent show which subscriber has delivery evidence? |
| [Courier](../courier/) | If an agent sends two notifications to one customer, can a reviewer tell which message actually has a delivery record? |
| [Knock](../knock/) | Could a delivery update on one channel make an agent close a different channel’s pending message? |
| [Paragon](../paragon/) | If a workflow is run again for a different connected user, can a reviewer trace the outcome to the right execution? |
| [Inngest](../inngest/) | When one event starts multiple runs, how does a downstream agent know which run produced the result it needs? |
| [BitPay](../bitpay/) | If two equal invoices are paid but only one is confirmed, which order can an agent mark as confirmed? |
| [Lithic](../lithic/) | When one authorization has multiple clearing events, can an agent attach the right event to each part of the purchase? |
| [Increase](../increase/) | If two transfers have the same amount, how does an agent trace a return to the correct payment instruction? |
| [Giftbit](../giftbit/) | Could an agent distinguish creating a reward from getting delivery evidence for the intended recipient? |
| [Spreedly](../spreedly/) | When two purchases have the same amount, can a reviewer show which authorization led to a successful capture? |
| [Finix](../finix/) | If two transfers update out of order, can an agent close only the merchant order tied to the successful transfer? |
| [Modern Treasury](../modern-treasury/) | Can a finance agent demonstrate which payout instruction corresponds to a completed payment order when two amounts match? |
| [Tango](../tango/) | If one reward in a bulk order fails to arrive, can an agent isolate that line item before considering a resend? |
| [Reloadly](../reloadly/) | When two airtime top-ups have the same value, can an agent tell which recipient’s transaction succeeded? |
| [Tremendous](../tremendous/) | How would an agent reviewing a multi-reward order show which recipient has a delivery record without exposing their email? |
| [Lob](../lob/) | When an agent mails two letters to one destination, can it tell which letter a later tracking event belongs to? |
| [EasyPost](../easypost/) | If one order ships in two parcels, can an agent keep the second parcel open when only the first tracker reports delivery? |
| [Shippo](../shippo/) | When an order has two shipments, can a reviewer tie a delivery update to the correct carrier and tracking number? |
| [Brevo](../brevo/) | When many events reach one webhook, can an agent trace delivery to the right message and recipient without relying on the webhook ID alone? |
| [ClickSend](../clicksend/) | If an agent submits two texts, can it show which message has a delivery receipt instead of relying on the batch response? |
| [Windmill](../windmill/) | When an agent retries a flow, can a reviewer identify which parent run produced a successful sub-job? |
| [PostGrid](../postgrid/) | When two certified letters go to one address, can a reviewer trace a carrier update to the correct mail order? |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

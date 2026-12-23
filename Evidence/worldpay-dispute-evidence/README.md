# Worldpay dispute-evidence replay

**Result: 6/6 checks passed on Worldpay's published documentation examples.** This is a DACS Integration Lab evidence check, not a Worldpay integration, a live dispute, or evidence of a missing feature across Worldpay's tools.

## Question

[Worldpay's discussion of agentic commerce liability](https://www.worldpay.com/en/insights/articles/agentic-commerce-liability-is-still-being-written) explains why a dispute reviewer needs evidence of what the shopper authorized. Do these two published examples alone establish that evidence?

## Inputs and scope

- [Worldpay FraudSight chargeback update example](https://docs.worldpay.com/access/products/fraudsight/update/chargeback)
- [Worldpay Hosted Payment Pages webhook example](https://docs.worldpay.com/access/products/hosted-payment-pages/webhooks)

The selected examples use the same merchant and transaction reference. That matches their documented fields, but does not prove they came from a single merchant transaction. The payment example says `sentForSettlement`, not completed settlement. Neither selected example provides a shopper mandate or a fulfillment record. The replay did not call Worldpay or use customer data. The mismatched order, mismatched merchant, and missing record are test controls.

## Reproduce

Save the block as `worldpay-dispute-replay.js` and run `node worldpay-dispute-replay.js`. No dependencies, credentials, or network access are required.

```js
const chargeback={transactionReference:"Memory265-13/08/1876",merchant:{entity:"default"},chargebackReasonCode:"31"};
const payment={eventDetails:{transactionReference:"Memory265-13/08/1876",merchant:{entity:"default"},type:"sentForSettlement"}};
function check(cb, event){
  const p=event?.eventDetails;
  if(!p?.transactionReference || !cb?.transactionReference || !p?.merchant?.entity || !cb?.merchant?.entity) return {correlation:"UNKNOWN"};
  if(p.transactionReference!==cb.transactionReference || p.merchant.entity!==cb.merchant.entity) return {correlation:"MISMATCH"};
  return {correlation:"MATCHED_DOCUMENTATION_FIELDS",paymentState:p.type,finalSettlement:"NOT_PROVEN",shopperMandate:"UNKNOWN",fulfillment:"UNKNOWN"};
}
const out=check(chargeback,payment);
const tests={
  "documented reference and merchant match":out.correlation==="MATCHED_DOCUMENTATION_FIELDS",
  "wrong order rejected":check({...chargeback,transactionReference:"another-order"},payment).correlation==="MISMATCH",
  "wrong merchant rejected":check({...chargeback,merchant:{entity:"another-merchant"}},payment).correlation==="MISMATCH",
  "missing record unknown":check(chargeback,null).correlation==="UNKNOWN",
  "settlement instruction is not final settlement":out.paymentState==="sentForSettlement"&&out.finalSettlement==="NOT_PROVEN",
  "mandate and fulfillment stay unknown":out.shopperMandate==="UNKNOWN"&&out.fulfillment==="UNKNOWN",
};
for(const [name, pass] of Object.entries(tests)){if(!pass)throw Error(name);console.log("PASS "+name);} console.log(JSON.stringify(out));
```

## Captured output

```text
PASS documented reference and merchant match
PASS wrong order rejected
PASS wrong merchant rejected
PASS missing record unknown
PASS settlement instruction is not final settlement
PASS mandate and fulfillment stay unknown
{"correlation":"MATCHED_DOCUMENTATION_FIELDS","paymentState":"sentForSettlement","finalSettlement":"NOT_PROVEN","shopperMandate":"UNKNOWN","fulfillment":"UNKNOWN"}
```

## What a real evaluation needs

One authorized sandbox or redacted merchant case linking the shopper's mandate, order, payment, and fulfillment. Verify that a reviewer can tell whether the purchase was within the mandate and which claims, if any, remain unproven. No cardholder data or production access is needed to review a suitable export.

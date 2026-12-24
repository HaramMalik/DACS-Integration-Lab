# Tronex Energy × DACS: from a transaction hash to a rental receipt

**The question:** “I was charged for this rental. Did the Energy reach the wallet I approved?”

| Today: look up the delegation | Proposed: review one DACS receipt |
| --- | --- |
| A transaction hash identifies a public TRON delegation and its recipient. | The receipt would link the approved rental, exact prepaid-balance debit and confirmed delegation to the **same order**. |
| The hash alone doesn't show which quote the customer approved or what Tronex deducted. | If the debit is missing, the receipt would say **debit not verified**. If the wallet differs from the approved quote, it would flag **delivery mismatch**. |

## Walk through one public example

In [TronZero’s published TRON case](https://tronzero.com/cases/energy-rental/), the paying wallet and the Energy recipient match. The published records show a **2 TRX transfer** followed **six seconds later** by [an Energy delegation](https://tronscan.org/#/transaction/7b8feb69474c142fa08432fdc2c0d0fd81088536efe37c98d706088517cfe92b) to that wallet. Six seconds is the interval between blocks for this case, not a delivery promise.

The Lab checked the provider-published records, generated a signed evidence receipt, verified its signature, and confirmed that changing the provider name after signing invalidated it. The direct TRON node lookup timed out, so the receipt records the published source, **not independent node confirmation**. This is a different provider’s example: the 2 TRX transfer is not a Tronex account debit, and it does not establish a Tronex quote, rental window or order.

The accompanying [12-check Tronex workflow replay](README.md) uses synthetic records to demonstrate how DACS handles an exact debit, a wrong wallet, or missing evidence.

## What we'd deliver to Tronex

A read-only integration that generates signed rental receipts and flags mismatches, while raw balance and order records stay in Tronex’s environment. Finance and support would have a single record to consult instead of matching the quote, debit and transaction separately. To measure the benefit, compare reconciliation time per order and how many orders need manual review.

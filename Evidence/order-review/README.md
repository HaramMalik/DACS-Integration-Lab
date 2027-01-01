# Which delivery date can the supplier rely on?

**Wednesday is confirmed. Friday still needs a buyer decision.** In this example, a rule moved one delivery from Monday to Wednesday. That rule did not give the supplier a new two-day allowance.

[DACS Integration Lab](../../README.md) · Demos Network · 2 January 2027 · Offline study with fictional parties

## One order, two deliveries

A buyer ordered 50 laptops for Site 1. The first 30 are due on 8 January. The remaining 20 are the subject of the change request. Dates are in January 2027.

| Record | First 30 | Remaining 20 | Decision | Date used for review |
| --- | --- | --- | --- | --- |
| [Revision 1](revision-1.txt) | 8 Jan | Mon 11 Jan | A person approved the order | 11 Jan |
| [Revision 2](revision-2.txt) | 8 Jan | Wed 13 Jan | The buyer’s rule allowed the change | 11 Jan |
| Further request | 8 Jan | Fri 15 Jan | Buyer review required | 11 Jan |

The buyer’s rule in this exercise allows a delay of up to two days from the last date a person approved. Friday is four days later. The supplier should keep the first delivery on schedule. If the buyer declines Friday, Wednesday remains in force unless the buyer changes or withdraws that approval.

**What can a supplier check?** The two signed agreements preserve the delivery ID, quantity, destination, date and source of approval. The second agreement points back to the first. A supplier can distinguish the current date from the date used to assess another change. A separate status check is needed to learn whether approval still holds.

## Lab observations

| Change tested | Result in the exercise |
| --- | --- |
| Monday to Wednesday, same quantity and site | Within the rule |
| Monday directly to Friday | Buyer review |
| Wednesday with 15 units instead of 20 | Buyer review |
| Supplier changes Site 1 to Site 2 | Reject the destination change |
| Monday to Wednesday, then Friday | Buyer review against Monday |
| Buyer withdraws approval while the order stays unchanged | Stop |
| Buyer status is too old | Check again |
| Date altered after signing | Signature fails |
| Date missing after import | Request the missing field |

The lab reproduced all nine expected decisions and rejected 17 additional alterations. These are internal test results. The two published records let a reader check the signatures and the link between revisions. They do not reproduce the full test suite.

## How to verify the two records

Each linked text file contains an agreement in JSON. For each revision, omit only the top-level `signatures` field, serialize the remainder with RFC 8785 and take its SHA-256 digest in lowercase hexadecimal. Verify both Ed25519 signatures over the UTF-8 text `dacs-agreement:v1:` followed by that digest. Decode each signature as unpadded base64url. The two `key:` identifiers contain the fictional parties’ raw public keys in hex.

| Revision | Agreement digest |
| --- | --- |
| 1 | `062b3a1c1aab353570e2bafbf4d5c37377318683abeafbd5ad74f40dc3dde78b` |
| 2 | `d5476770702ec3c409e36177ca7366999d6ada6823c7f27ea60e2a268aa47898` |

In revision 2, `previousAgreement` matches the first agreement digest. In both records, `explicitBaseline` matches the digest of the canonical revision 1 order object alone. These fields are part of the lab’s `terms.additionalTerms.orderReview` extension.

The example uses [DACS-3 agreement signing](https://github.com/DACS-Agent-commerce/DACS-Standard/blob/4bb9e48a1095ab32c06c25b7c0b52018d3ce4091/spec/DACS-3-NEGOTIATE.md). The lab supplied the keys, clock, listing and identity references. The example does not establish real-world identity, live authorization, settlement, partner adoption or DACS or UCP conformance.

## Compare with a supplier workflow

Can the receiving system preserve both dates after import and pause acknowledgment if the buyer withdraws permission? A synthetic order is sufficient for comparison.

[Original walkthrough](https://github.com/Universal-Commerce-Protocol/ucp/issues/1184#issuecomment-8265417981) · [Successive delays](https://github.com/Universal-Commerce-Protocol/ucp/issues/1184#issuecomment-8268122252) · [Approval baseline](https://github.com/Universal-Commerce-Protocol/ucp/issues/1184#issuecomment-8270667632) · [Two order revisions](https://github.com/Universal-Commerce-Protocol/ucp/issues/1184#issuecomment-8270926913) · [Buyer approval discussion](https://github.com/Universal-Commerce-Protocol/ucp/issues/1316)

# Which delivery date can the supplier rely on?

**Wednesday is confirmed. Friday still needs a buyer decision.** In this example, a rule moved one delivery from Monday to Wednesday. That rule did not give the supplier a new two-day allowance.

[DACS Integration Lab](../../README.md) · Demos Network · 2 January 2027 · Offline study with fictional parties

**[Revision 3 supplier import](#revision-3-supplier-import)** · [Signed Revision 3](revision-3.txt) · [Same-key replay](replay/)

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

## Revision 3 supplier import

[Request in UCP #1184](https://github.com/Universal-Commerce-Protocol/ucp/issues/1184#issuecomment-8299509221) · [Buyer approval discussion #1316](https://github.com/Universal-Commerce-Protocol/ucp/issues/1316)

**Import [Revision 3](revision-3.txt) alone first.** The buyer moves D1 one day earlier. Approving D1 does not renew or reset D2. All dates are in January 2027. The parties, keys and timestamps are synthetic.

| Delivery | Qty | Due in R2 | Due in R3 | Last explicit approval reported by R3 |
| --- | ---: | --- | --- | --- |
| D1 | 30 | Fri 8 | Thu 7 | Thu 7 · A3 · R3 |
| D2 | 20 | Wed 13 | Wed 13 | Mon 11 · A1 · R1 |

**Supplier view with R3 alone** — D2 is scheduled for Wednesday 13 January. The signed statement identifies Monday 11 January as its approval baseline. Show “original unavailable” and hold acknowledgment if the approval cannot be verified. Do not silently promote Wednesday to the baseline, apply A3 to both deliveries or infer live authority from the signatures.

**With history** — Compare the D2 reference to the digest of the order in [R1](revision-1.txt), and match the approval ID, order, line, delivery ID and date. [R2](revision-2.txt) records the rule-based move to Wednesday. The two-day allowance still runs from Monday. Friday 15 January requires another buyer decision. History alone cannot establish current authorization.

### Choose one import path

1. **Original records plus [R3](revision-3.txt).** Its `previousAgreement` points to the published R2 digest. The original ephemeral signing keys were discarded. R3 uses fresh lab keys. The link proves which record was referenced. A strict same-signer check must flag the key change. No authorized key rotation is asserted.
2. **[Replay R1](replay/revision-1.txt) → [Replay R2](replay/revision-2.txt) → [Replay R3](replay/revision-3.txt).** Import in a separate test environment for one consistent buyer and seller key pair throughout. The three order objects match the originals in the first path. The replay uses separate job IDs and agreement digests. Do not mix histories.

### Fields and verification

The lab extension `terms.additionalTerms.orderReview` changes to `lab-split-delivery-v2` in R3. Read `order.approvalScope` as the deliveries explicitly approved in this revision. Join each `order.deliveries[].id` to `deliveryApprovals[id]` by ID, regardless of row order. This replaces the single order-wide baseline. Preserve the original signed object alongside the imported fields.

- `approvedDue` is the asserted date. `orderDigest` identifies the canonical **order object** at the referenced revision. A missing or mismatched reference leaves approval unverified.
- `previousAgreement` identifies the previous **unsigned agreement body**. Check the signatures and digests using the procedure above. All date and approval fields are inside the signed body.
- D2’s R1 order digest in both paths is `4fe1a011a8850fc98395e5c8577f1025f13560651d63629c276b119781038196`.

| Record | Agreement digest |
| --- | --- |
| R3 linked to original R2 | `65d6b7ea528a9c6f2646afc25c0c00f2c4076811895f851071a61ca9d32541c0` |
| Replay R1 | `6c576a70d1fbd89ae748c8d50eb1b01594a85338957838e3724a18741df29c0e` |
| Replay R2 | `4632ddc39f410a5217694916ddcc7e289483264dc18a8df50939415d438da6d6` |
| Replay R3 | `b278ffaba37834871a3032b0f85ffa3b606a1cb94f70b4eaa2cb727cacaed07f` |

**Local results.** We imported R3 alone into SQLite, closed and reopened the database, and read both deliveries back by ID. D2 retained both dates and its A1 reference. We verified 12 signatures across the six records and rejected six alterations per R3 variant, including changed dates, missing approval data and duplicate signatures. The original-to-R3 signer change was detected. These results describe our offline checks. A separate supplier import and a live authority check remain open.

## Compare with a supplier workflow

Can the receiving system preserve both dates after import and pause acknowledgment if the buyer withdraws permission? A synthetic order is sufficient for comparison.

[Original walkthrough](https://github.com/Universal-Commerce-Protocol/ucp/issues/1184#issuecomment-8265417981) · [Successive delays](https://github.com/Universal-Commerce-Protocol/ucp/issues/1184#issuecomment-8268122252) · [Approval baseline](https://github.com/Universal-Commerce-Protocol/ucp/issues/1184#issuecomment-8270667632) · [Two order revisions](https://github.com/Universal-Commerce-Protocol/ucp/issues/1184#issuecomment-8270926913) · [Buyer approval discussion](https://github.com/Universal-Commerce-Protocol/ucp/issues/1316)

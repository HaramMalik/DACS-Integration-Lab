# Mudwater: independent replay of one public claim

**Verified 2026-12-23 UTC.** Mutant Ape #8056's Ethereum owner submitted the claim and burned two allotment units. The corresponding Solana delivery created **Mudwater Pack 0** and **Mudwater Pack 1** for the same Solana recipient. This is an independent, read-only observation of the campaign. It is not a DACS deployment, an InsumerAPI attestation, a partnership, or an operator-approved pilot.

## Sources and observed result

- [Official campaign FAQ](https://mudwater.bayc.com/faq/) and [official release configuration](https://mudwater.bayc.com/v1/release.json). Yuga's published rules allow owners or delegates. This example matched the owner directly; no delegate was needed to explain the observed claim.
- [Ethereum claim](https://etherscan.io/tx/0xb39e16266064378ab744405c879af82f885d2c6a1659750acc434ca31c88ddbf), block 26690522 (`0x19743da`). The submitter and the NFT contract's historical owner at both block 26690521 and 26690522 were `0x4543c4bfb90d3a0e44bf8b26198a650613918f64`. No Transfer for that token was logged in the claim block. The successful receipt includes a burn from the token-bound account of two units, with the low bits of the entitlement identifier equal to `0x1f78` (#8056).
- [Chainlink CCIP delivery](https://ccip.chain.link/msg/0x7698e06f7ecfd79fd558e03ab6719ad2692b830b6afc753e620d19ec136048a1) matched the Ethereum hash and the Solana signature below and was marked SUCCESS.
- [Solana execution](https://explorer.solana.com/tx/5VpAKypHpBSpERJLAmZU4r2UUGpiFZrWkNuqoYRD4t16WTszJ8VDjeC26YSd8LixbQmov4UMxWQLmcomNdSphc4R), slot 484859564, succeeded. The official Mudwater program called Metaplex Core twice to create packs in the release's packs collection. The two Solana RPCs returned matching inner instructions. The owner field was `E77KP3tvmcfgaTrMisnuNxL1F91G8mmFaL2QJmfY8N8t` for both.
  - Pack 0: `AWAQRmPkcNjppQnz5aTkRA2AgvLh5tkp5ZphHMJBF4uw`
  - Pack 1: `43fS4eGJKerkWGTAEgnr8tVs3GcwfyBjhVBNuDxoFESz`

## Replay checks

1. Use an archive endpoint such as `https://eth.drpc.org`. Call `eth_getTransactionReceipt` for the source hash; compare success, sender, and the entitlement contract's ERC-1155 TransferSingle burn to zero. The event data has two 32-byte words: entitlement ID and quantity.
2. Call Ethereum `eth_call` on MAYC (`0x60e4d786628fea6478f785a6d7e704777c86a7c6`) at `0x19743d9` and `0x19743da`, using the `ownerOf` selector `0x6352211e` followed by the left-zero-padded 32-byte word `0x1f78`. Compare the low 20 bytes to the sender. Query `eth_getLogs` on MAYC for that block, the Transfer event and indexed token ID to confirm no same-block transfer.
3. Fetch the [CCIP message JSON](https://api.ccip.chain.link/v2/messages/0x7698e06f7ecfd79fd558e03ab6719ad2692b830b6afc753e620d19ec136048a1). Compare the status, source transaction hash and destination receipt signature against both chains.
4. Use Solana `getTransaction` with the destination signature and `{"encoding":"jsonParsed","maxSupportedTransactionVersion":0}` on `https://api.mainnet-beta.solana.com` and/or `https://solana-rpc.publicnode.com`. Confirm `meta.err` is null. Identify the two Metaplex Core CreateV1 instructions directly under Mudwater's `CcipReceive` and their nested system create-account records. Compare the collection with `collections.packs` in the official release config.
5. Use the [Metaplex CreateV1 schema](https://github.com/metaplex-foundation/mpl-core/blob/main/clients/js/src/generated/instructions/createV1.ts): instruction accounts at zero-based indexes 0, 1 and 4 are the new asset, collection and recipient. Base58-decode each instruction's data; byte 0 is the CreateV1 discriminator (0), byte 1 is the data state, and bytes 2–5 encode the little-endian name length (15 in both records), followed by the UTF-8 name. Identify the packs from the historical transaction rather than expecting the accounts to still hold unspent packs.

## What an authorized pilot still needs

The operator agrees to one test claim, identifies the workflow owner, and supplies the expected verification volume. If the rule is ownership at claim acceptance, take a fresh InsumerAPI eligibility attestation at acceptance, independently verify the exact token ID if required, and use DACS to link those results to the accept/reject decision and reward delivery. The historical public replay cannot substitute for the fresh attestation.

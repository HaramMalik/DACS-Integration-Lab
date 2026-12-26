# Evidence register

[Overview](README.md) · [Discuss an integration](SERVICES.md)

[Lifecycle output](../docs/lifecycle.txt) · [InsumerAPI results](../Evidence/insumerapi/live/results.txt) · [Council preflight results](../Evidence/council-kit-preflight/RESULTS.txt)

## Signed commerce records

At revision `584d8a84a16e4dfa534aaddc808c2a68ad552cc7`, the legacy offline fixture passed five hash checks and seven top-level signature checks. The replay rejected a missing stage, reordered stages, a wrong signing domain, an edited amount, an altered bundle with a recalculated hash and a repeated signer.

The fixture has empty vet and settlement arrays. Its signatures alone cannot prove signer authority, complete external references, payment finality or current conformance.

## InsumerAPI and wallet authorization

Two previously captured responses verified against recorded evidence. One satisfied the condition. The other failed the condition despite a valid signature. Altering the recorded result or threshold caused rejection. This answers an order-time question. Current eligibility requires a fresh check.

- Historical replay revision `69675bd6cb0847bf24ccabf7230f16fa5889fe90`
- Wallet reference revision `8e76bdf22de80df22965ce347bdbfa8597e8eecd` binds a wallet challenge to an order and records the execution-time check.
- ERC-1271 coverage used an isolated chain and synthetic issuer. Live mainnet contract-wallet acceptance remains unverified.

[InsumerAPI developer documentation](https://insumermodel.com/developers/) lists both examples as references. Neither establishes a production deployment.

## XDrop historical observation

At revision `8d99048a4c99da68fb7890b639992261125cafbe`, two read-only observations for the same token matched at Ethereum blocks 26680097 and 26680100. The Lab simulated the registration and claim decisions after the campaign. No participant registered, claimed or moved funds through this test.

## MCP and commerce

Twenty synthetic MCP profiles cover call and result matching. Another 22 action profiles examine attribution across seven scenarios. The tests assume trusted inputs. A matching tool response alone cannot establish downstream delivery. For example, evidence for one parcel cannot close a split shipment without evidence for the remainder.

## Exact release delivery

The independent Council public-kit preflight recorded 11 passing checks. A receipt for the requested archive satisfied the local request. A valid receipt for the Lab’s different version left it open. The Lab used a disposable test key. Council did not sign these receipts or conduct this test.

[Request a private review](mailto:malik@kynesys.xyz?subject=DACS%20evidence%20review)

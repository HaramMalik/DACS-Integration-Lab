# QoreChain Diana | DACS-5 portability check
**Engineering handoff · Offline result · No transaction submitted**

## Decision for QoreChain
Can a native Cosmos transaction preserve the exact commitment below? The bundle stays off the QoreChain transaction. Existing DACS signatures stay intact. This is a proposed secondary anchor, independent of any future settlement rail.

## Replay from GitHub

Use Node 24.24.0 and Python 3. After cloning, the core replay runs offline with no wallet or dependencies.

```sh
git clone --depth 1 https://github.com/HaramMalik/DACS-Integration-Lab.git
cd DACS-Integration-Lab/Evidence/qorechain-diana
python3 build.py
sha256sum -c SHA256SUMS
node replay.mjs
```

Compare [expected output](results.txt) with the [verifier](replay.mjs). For the core transport check alone run `node replay.mjs --transport-only`. Inspect the [signed fixture](fixtures/lifecycle.json), [Python encoder](build.py) and [unsigned body](unsigned.hex).

| Evidence | Local result |
|---|---|
| Existing DACS v0.1 test vector | Five artifact hashes and seven top-level Ed25519 signatures verified. Six invalid cases rejected. |
| Python encoder to Node decoder | 219-byte unsigned Cosmos TxBody with one MsgSend and an 83-byte memo. Five invalid bodies rejected. |
| Optional detached ML-DSA-87 | 4,627 bytes verified against a disposable lab public key. Altered statement and altered signature failed. |

**Copy this exact ASCII memo without whitespace**

```
dacs-lab:v1:sha256:ffd1956f2e90703ac914168214461a245bc8a96dda52dd1340eec7cc55d07e0b
```

The digest is the full fixture bundle content hash, including signatures. The signing input differs. The original session ID is regen-lifecycle-0001. The memo is a proposed Lab format. Never put identity data, keys or the full bundle in it.

## Smallest independent next step
1. QoreChain engineering can decode unsigned.hex with its own SDK. An optional cross-check for a project already using cosmjs-types is included as `node cosmos-check.cjs`. For that optional [Cosmos codec check](cosmos-check.cjs), install with `npm install --no-save --no-package-lock --ignore-scripts cosmjs-types@0.10.1` in this folder. Please report SDK version, decoded memo and whether a round trip matches. No wallet needed.
2. If the memo is supported, use your own funded Diana test account to construct a NEW team-controlled self-transfer with the memo. The sample uses a zero-address placeholder and 1 uqor only for encoding. Never sign or submit the included body. Retain keys locally. Use QoreChain's native signing workflow.
3. Share only chain ID, transaction hash, height, explorer link and expected public signer. Both teams should check successful execution, the decoded memo, sender and block inclusion from separate nodes. Compare to the locally recomputed bundle hash. Missing or conflicting data stays unverified.
4. Follow with a fresh agreed session and Demos record reference for a joint result. The public fixture is reusable and proves no unique origin or timing.

## Scope
The two codecs are fixture-specific lab implementations. No QoreChain SDK run, native co-signing, validator acceptance, Demos record write, live anchor or payment has been demonstrated. The separate ML-DSA experiment signs a lab statement about the unsigned sample and is neither a DACS signature change nor QoreChain's hybrid signing format. The supplied demo key proves consistency only. No general conformance, identity binding, settlement or authorization claims.

## References
- Lab fixture, license and replay https://github.com/HaramMalik/DACS-Integration-Lab/tree/269c16bdc1b651baa4640ac5b30f29b11284b360
- https://docs.qorechain.io/qorex/dapp-integration/
- https://docs.qorechain.io/qoresign/quickstart/
- https://docs.qorechain.io/getting-started/connecting-to-testnet/

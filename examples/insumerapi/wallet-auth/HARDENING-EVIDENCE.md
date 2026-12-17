# Additional hardening evidence

This supplements DELIVERY-EVIDENCE.md; it is not a production certification or a partner acceptance.

| Scope | Evidence | Boundary |
|---|---|---|
| PostgreSQL atomic consumption | [CI 50138275135](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50138275135) | Independent connections and reconnect; not a distributed deployment |
| Funded account inclusion | [CI 50139140548](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50139140548) | Public Ethereum deposit contract, RPC proof, not an issuer attestation or wallet authentication |
| Genuine Insumer Merkle accept/refuse and separate-process replay | [CI 50138328427](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50138328427) | Two RPC providers, account absence, retained header trust external; no consensus light client |
| ERC-1271 deployed contract | [CI 50140663479](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50140663479) | Isolated EVM fixture, valid signer accepted, wrong signer and changed order rejected; not integrated into issuer order lifecycle |
| Genuine PostgreSQL-backed order | [CI 50141280771](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50141280771) | Passed |

## Combined reference lifecycle results
Tested source: `246fa7cc21c26f8c049448161ff88838892048b1`.
- [Combined ERC-1271 CI 50142333000](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50142333000): deployed local contract, PostgreSQL concurrent nonce consumption, service recreation replay rejection, signed acceptance/refusal and historical replay with synthetic dual-signed issuer fixtures, duplicate attestation rejection.
- [Wallet regression 50142333060](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50142333060) and [DACS regression 50142332951](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50142332951): success.
- Actual log records `contractOrderReplay:true` and `duplicateRejected:true` for both met=true and met=false. Ganache used its JavaScript fallback after a native module warning; tests passed.

## Remaining production gates
- Contract-order tests use synthetic issuer keys and a local EVM, not genuine Insumer contract-wallet attestations. Historical RPC trust and finality are external; the local chain ID differs from the Ethereum eligibility condition. Contract-order attestation consumption in this combined test is in-memory, while PostgreSQL nonce consumption and genuine EOA transactional consumption are tested separately.
- Historical Merkle replay trusts the retained header; independent header authentication is not established by replay alone.
- Production deployment requires team approval, durable nonce and order persistence, transactional recovery, managed trust roots, secret management, and operational review.
- No paid API access, production deployment, certification, or formal partnership is claimed.


## Subsequent corrective review — 18 December 2026

Verified source: [c04e474](https://github.com/HaramMalik/DACS-Integration-Lab/tree/c04e474593081339a4a870617ddaf0223f318800/examples/insumerapi/wallet-auth).

- [Contract and Merkle CI](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50161385445): successful dedicated Merkle regression and deployed contract calls.
- [DACS regression](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50161385423): successful.
- ERC-1271 uses fresh numbered authentication blocks, issuance-height lower bound, retained canonical hash and subsequent finality confirmation. Revoked signer and reorganized hash are rejected in the isolated fixture.
- Condition chain is bound to challenge and order authentication. Local chain ID 1 is an isolated EVM, not Ethereum mainnet.
- Whole ETH thresholds are scaled to wei; funded-account boundary tests and absent-account zero/canonical hash cases execute in CI.
- Combined contract orders use PostgreSQL issuer/attestation uniqueness and reject duplicate consumption across store instances.
- Native balance transport is exercised against a synthetic issuer with a deployed local contract wallet. Genuine live contract-wallet issuer acceptance remains unverified; no mainnet deployment or paid request is claimed.
- Historical replay is distinct from live authorization. Finality confirmation is callable; continuous production monitoring is outside this evidence.

This is reproducible lab evidence, not certification or production approval.


### Finishing verification
Source commit `8e76bdf22de80df22965ce347bdbfa8597e8eecd`: corrected numbered-block comment; delayed finality regression (initial refusal, later confirmation); continuous synthetic issuer transport, signed refusal, historical replay and durable PostgreSQL duplicate rejection. Both push workflows passed: [contract and Merkle](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50163106217) and [DACS regression](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50163106088). Finality transition is simulated; no genuine mainnet contract-wallet issuer execution is claimed.

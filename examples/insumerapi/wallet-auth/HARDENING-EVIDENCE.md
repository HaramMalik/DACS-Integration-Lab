# Additional hardening evidence

This supplements DELIVERY-EVIDENCE.md; it is not a production certification or a partner acceptance.

| Scope | Evidence | Boundary |
|---|---|---|
| PostgreSQL atomic consumption | [CI 50138275135](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50138275135) | Independent connections and reconnect; not a distributed deployment |
| Funded account inclusion | [CI 50139140548](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50139140548) | Public Ethereum deposit contract, RPC proof, not an issuer attestation or wallet authentication |
| Genuine Insumer Merkle accept/refuse and separate-process replay | [CI 50138328427](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50138328427) | Two RPC providers, account absence, retained header trust external; no consensus light client |
| ERC-1271 deployed contract | [CI 50140663479](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50140663479) | Isolated EVM fixture, valid signer accepted, wrong signer and changed order rejected; not integrated into issuer order lifecycle |
| Genuine PostgreSQL-backed order | [CI 50141280771](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50141280771) | Pending at time of writing |

## Remaining gates
- Full ERC-1271 challenge consumption, chain-bound order evidence and historical verification under explicit trust policy.
- Confirm genuine PostgreSQL-backed acceptance and refusal, duplicate rejection and regression.
- Production deployment requires team approval, durable nonce and order persistence, transactional recovery, managed trust roots, secret management, and operational review.
- No paid API access, production deployment, certification, or formal partnership is claimed.

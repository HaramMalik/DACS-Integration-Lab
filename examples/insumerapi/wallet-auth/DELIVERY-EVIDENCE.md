# InsumerAPI reference delivery evidence

## Live verification
Tested source: [11b8cf5](https://github.com/HaramMalik/DACS-Integration-Lab/tree/11b8cf577a7db3cd0f4b83963479c48bdbff4661/examples/insumerapi/wallet-auth).
[Workflow 50132647922](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50132647922) completed successfully on December 17, 2026 UTC. Both jobs were inspected.

| Scenario | Attestation ID | Proof verified | Absent | Met | Wrong root rejected |
|---|---|---|---|---|---|
| [Acceptance](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50132647922/job/154583857874) | ATST-8CAEDC6F8529C036 | true | true | true | true |
| [Refusal](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50132647922/job/154583858525) | ATST-B0A6201E84E3C827 | true | true | false | true |

Both jobs reported subjectVerified, orderReplayVerified and privateStorageReplayVerified true; four subject, two policy and three order negative cases were reported per scenario. Both npm test steps succeeded. These are genuine issuer responses, not synthetic fixtures. The live proof cases exercise absence, not funded-account inclusion; synthetic inclusion tests are separate.

## Review improvements
60-second clock skew allowance, canonical intent hash, documented EOA-only scope and in-process single-use attestation consumption. [Hardening CI](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50131497726). [Regression](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50132647852). [Standard wallet CI](https://github.com/HaramMalik/DACS-Integration-Lab/actions/runs/50132647860).

## Boundaries
Finalized header obtained from configured trusted Ethereum RPC; not independent consensus verification. Historical Merkle checking does not renew execution-time eligibility. Private evidence and raw balances are not published; ephemeral CI retention is not durable archival storage. Historical order replay and Merkle verification are separate checks; no claim of standalone retained Merkle replay after producer exit. In-process consumption is not durable cross-process replay prevention. No ERC-1271 support, production deployment, certification or commercial agreement is claimed. This document records prior tested commits, not a new test of the documentation commit.

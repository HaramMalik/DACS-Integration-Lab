# DACS Integration Lab

**Can your team prove that an agent executed the exact action a customer approved?**

[Review selected results](Portfolio/README.md) · [Scope a paid pilot](Portfolio/SERVICES.md) · [Contact Haram Malik](mailto:malik@kynesys.xyz?subject=DACS%20private%20pilot)

Bring one synthetic workflow and one result that should fail. A private engagement can test whether the evidence matches the approved action, flag mismatches and identify what remains unresolved.

[Commercial scope](Portfolio/COMMERCIAL.md) · [Architecture](Portfolio/ARCHITECTURE.md) · [Security reports](Portfolio/SECURITY.md)

## Technical reference archive

[![Demos Network homepage showing the five stages of agentic commerce](docs/demos-network.webp)](https://demos.sh)

<sub>Image from [Demos Network](https://demos.sh). The on-chain receipt shown belongs to the website illustration. This lab runs offline.</sub>

[![CI](https://github.com/HaramMalik/DACS-Integration-Lab/actions/workflows/replay.yml/badge.svg?branch=main)](https://github.com/HaramMalik/DACS-Integration-Lab/actions/workflows/replay.yml)
[![DACS v0.1](https://img.shields.io/badge/DACS-v0.1-2B36D9)](docs/standard.md)
[![Prototype](https://img.shields.io/badge/maturity-prototype-FF4808)](docs/roadmap.md)
[![MIT](https://img.shields.io/badge/license-MIT-14172E)](LICENSE)


Reproducible evidence for the [Demos Agent Commerce Standards (DACS)](https://github.com/DACS-Agent-commerce/DACS-Standard). Run an offline verification, inspect cryptographic receipts and learn what evidence a live settlement would require.

**Can another system check what an agent agreed to, what it paid and where the result went?** This lab shows how to inspect signed commerce records and where a reviewer still needs independent evidence.

**Maintained by [Haram Malik](https://github.com/HaramMalik)** · AI Infra Architect @Demos Network · [malik@kynesys.xyz](mailto:malik@kynesys.xyz) · [LinkedIn](https://www.linkedin.com/in/harammalik/)

[Official DACS standard](https://github.com/DACS-Agent-commerce/DACS-Standard) · [Demos Network](https://demos.sh) · [Architecture](docs/architecture.md) · [Roadmap](docs/roadmap.md) · [Changes](CHANGELOG.md)

## Start here

| Your goal | First step |
| --- | --- |
| Evaluate the evidence | [Inspect the signed fixture](fixtures/lifecycle.json) and [compare expected results](docs/lifecycle.txt) |
| Assess a Demos Network integration | [Review the five substrate requirements](docs/standard.md#demos-integration-boundaries) |
| Scope a pilot | [Describe one synthetic workflow](#explore-an-integration) and define the pass criterion |

## [Evidence](Evidence/)

| System | Review question |
| --- | --- |
| [MCP tool results](Evidence/mcp/) | Can another reviewer match the output to the intended call? Explore 20 profiles. |
| [Paymentwall](Evidence/paymentwall/) | Can a retry credit the same purchase twice? |
| [Civic](Evidence/civic/) | Does a permitted MCP call have a matching response? |
| [Saleor](Evidence/saleor/) | Have two units of the same order line actually been fulfilled? |
| [ShipHero](Evidence/shiphero/) | Can one shipped parcel close a split order? |
| [Didit](Evidence/didit/) | Can a previous identity session satisfy a new request? |
| [Action reviews](Evidence/review/) | Which request does an observed outcome belong to? Explore 22 synthetic profiles. |
| [Resend](Evidence/resend/) | Should an agent retry an order confirmation after 24 hours? |
| [AgentMail](Evidence/agentmail/) | Which recipient’s server accepted the message? |
| [Rye](Evidence/rye/) | Which payment has a confirmed order? |
| [Locus](Evidence/locus/) | Does a valid event match this checkout session and order? |
| [Cryptorefills](Evidence/cryptorefills/) | Can the merchant receipt be checked against the session? |
| [InsumerAPI](Evidence/insumerapi/) | Was the attestation valid at order time? |
| [Zapier](Evidence/zapier/) | Was a scheduled Slack post observed? |

These independent replays use public or synthetic inputs. They do not establish a deployed integration.

## Run the five-stage replay

Run the following from a local checkout with Node.js 22 or 24. No wallet, API key, network call or package installation is required.

```sh
node Evidence/lifecycle.mjs
```

The replay checks **five content hashes and seven top-level Ed25519 signatures** from one [upstream fixture](fixtures/lifecycle.json). It then runs six negative cases. Try the final bundle case to see why recalculating a hash after editing an outcome cannot repair the signature.

| Stage | Signed record | Local checks |
| --- | --- | --- |
| 01 · Identify | Listing | Listing hash and seller signature |
| 02 · Vet | CompositeVerificationRecord | Record hash and verifier signature |
| 03 · Negotiate | AgreementDocument | Listing reference and two distinct signatures |
| 04 · Settle | SettlementEvidence | Evidence hash and signer’s signature |
| 05 · Verify | AttestationBundle | Listing reference and two bundle signatures |

[Expected output](docs/lifecycle.txt) · [Source revision and verification limits](docs/standard.md) · [Replay code](Evidence/lifecycle.mjs)

> **Scope** · Independent engineering prototype for the Demos ecosystem. The pinned fixture uses legacy signature encoding. These checks do not certify DACS conformance, establish a live settlement or imply endorsement by Demos or a partner.

## Test an integration

An agent has approval to deliver order 1 to A. The service reports A, but a separate observation shows B. Can a reviewer catch the discrepancy without reading the order contents?

For this separate synthetic fixture, run these commands from the repository root with Python 3.10 or later. No dependencies, credentials or network access are needed.

```sh
python3 Evidence/receipt.py
python3 -m unittest discover -s tests -v
```

On Windows, use `py -3` in place of `python3`. [See the expected output](docs/results.txt).

| Approved | Requested | Reported | Observed | Decision |
| --- | --- | --- | --- | --- |
| A | B | — | — | Outside approval |
| A | A | — | — | Unresolved |
| A | A | A | — | Reported only |
| A | A | A | B | Inconsistent |
| A | A | A | A | Simulated match |

Each record also carries an order ID. Even a matching destination fails reconciliation when the observation belongs to another order. This replay assumes reliable inputs and does not authenticate them.

## Contribute and review

- [Architecture and evidence boundaries](docs/architecture.md) explains the model and its limits.
- [Roadmap](docs/roadmap.md) describes what would justify a pilot.
- [Contributing](CONTRIBUTING.md) covers test cases and evidence.
- [MIT license](LICENSE) covers the lab code. The Demos website screenshot and branding are excluded. The upstream fixture carries its [own MIT notice](fixtures/LICENSE).

## Explore an integration

**For public technical review**, [propose a synthetic workflow](https://github.com/HaramMalik/DACS-Integration-Lab/issues/new?template=integration.yml). Include the expected result and one case that should fail or remain unresolved. Anyone can read public issues.

**For a private pilot**, [email Haram](mailto:malik@kynesys.xyz?subject=DACS%20pilot%20inquiry) with the workflow, who will review it, a measurable success criterion and your preferred review date. Keep credentials and customer records out of both channels.

[See how a review progresses to a pilot and deployment](docs/roadmap.md). Commercial terms and client implementations stay outside this repository.

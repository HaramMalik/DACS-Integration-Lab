[![Demos Network homepage showing the five stages of agentic commerce](docs/demos-network.webp)](https://demos.sh)

<sub>Image from [Demos Network](https://demos.sh). The receipt shown is illustrative.</sub>

[![Public evidence checks](https://github.com/HaramMalik/DACS-Integration-Lab/actions/workflows/replay.yml/badge.svg?branch=main)](https://github.com/HaramMalik/DACS-Integration-Lab/actions/workflows/replay.yml)
[![DACS v0.1](https://img.shields.io/badge/DACS-v0.1-2B36D9)](docs/standard.md)
[![Prototype](https://img.shields.io/badge/maturity-prototype-FF4808)](docs/roadmap.md)
[![MIT](https://img.shields.io/badge/license-MIT-14172E)](LICENSE)

# DACS Integration Lab

**Can an independent reviewer tell whether an agent carried out the exact action a customer approved?**

The Lab applies the [Demos Agent Commerce Standards (DACS)](https://github.com/DACS-Agent-commerce/DACS-Standard) to real and simulated workflows. It shows how to compare an agreement with a payment record or a delivery confirmation, and when the evidence still leaves an order open.

**Maintained by [Haram Malik](https://github.com/HaramMalik)** · AI Infrastructure Architect at [Demos Network](https://demos.sh) · [Email](mailto:malik@kynesys.xyz) · [LinkedIn](https://www.linkedin.com/in/harammalik/)

[Official DACS standard](https://github.com/DACS-Agent-commerce/DACS-Standard) · [Demos Network](https://demos.sh) · [Architecture](docs/architecture.md) · [Roadmap](docs/roadmap.md) · [Changes](CHANGELOG.md)

## Start here

| Your goal | First step |
| --- | --- |
| Evaluate the evidence | [Review selected results and their limits](Portfolio/EVIDENCE.md) |
| Assess a Demos Network integration | [Check identity, storage, external evidence, privacy and settlement requirements](docs/architecture.md#production-readiness) |
| Scope a paid pilot | [Choose one workflow and agree on a measurable result](Portfolio/SERVICES.md) |

## Five stages of agent commerce

In the [recorded lifecycle test](docs/lifecycle.txt), the Lab verified **five content hashes and seven top-level Ed25519 signatures**. It rejected six invalid cases, including an edited payment amount and a repeated signer.

| Stage | Signed record | Local checks |
| --- | --- | --- |
| 01 · Identify | Listing | Listing hash and seller signature |
| 02 · Vet | CompositeVerificationRecord | Record hash and verifier signature |
| 03 · Negotiate | AgreementDocument | Listing reference and two distinct signatures |
| 04 · Settle | SettlementEvidence | Evidence hash and signer’s signature |
| 05 · Verify | AttestationBundle | Listing reference and two bundle signatures |

A signed settlement record alone cannot establish payment finality. The offline example uses a legacy fixture with empty vet and settlement arrays. [See the verification limits](docs/standard.md).

## [Evidence](Evidence/)

| System | Review question |
| --- | --- |
| [InsumerAPI](Evidence/insumerapi/) | Was the attestation valid at order time? |
| [MCP tool results](Evidence/mcp/) | Can another reviewer match the output to the intended call? Explore 20 profiles. |
| [Linear](Evidence/linear-live-mcp/) | Did a retry cause a second status transition? |
| [XDrop](Evidence/xdrop/) | Did the same token match at both historical observations? |
| [Action reviews](Evidence/review/) | Which request does an observed outcome belong to? Explore 22 synthetic profiles. |
| [Paymentwall](Evidence/paymentwall/) | Can a retry credit the same purchase twice? |
| [Civic](Evidence/civic/) | Does a permitted MCP call have a matching response? |
| [Saleor](Evidence/saleor/) | Have two units of the same order line actually been fulfilled? |
| [ShipHero](Evidence/shiphero/) | Can one shipped parcel close a split order? |
| [Didit](Evidence/didit/) | Can a previous identity session satisfy a new request? |
| [Resend](Evidence/resend/) | Should an agent retry an order confirmation after 24 hours? |
| [AgentMail](Evidence/agentmail/) | Which recipient’s server accepted the message? |
| [Rye](Evidence/rye/) | Which payment has a confirmed order? |
| [Locus](Evidence/locus/) | Does a valid event match this checkout session and order? |
| [Cryptorefills](Evidence/cryptorefills/) | Can the merchant receipt be checked against the session? |
| [Zapier](Evidence/zapier/) | Was a scheduled Slack post observed? |
| [Council](Evidence/council-kit-preflight/) | Was the requested version received? |
| [Cleverbridge](Evidence/cleverbridge/) | Which reimbursement records are still missing? |
| [Tronex](Evidence/tronex/) | Do the debit and delivery refer to the same order? |

These independent reviews include synthetic cases, historical replays and read-only observations. The Linear test used synthetic issues in a live test workspace. Provider names identify the systems studied. The results do not establish certification, endorsement or production adoption.

## What a reviewer can decide

An agent has approval to deliver an order to A. The service reports delivery to A, but an independent observation shows B. Even if the amount matches, the reviewer should flag the discrepancy.

| Approved | Requested | Reported | Observed | Decision |
| --- | --- | --- | --- | --- |
| A | B | — | — | Outside approval |
| A | A | — | — | Unresolved |
| A | A | A | — | Reported only |
| A | A | A | B | Inconsistent |
| A | A | A | A | Simulated match |

The [synthetic test](docs/results.txt) assumes trusted inputs. A receipt for another order leaves the requested order open, even when the destination matches.

## Explore an integration

**Public technical review** · [Propose a synthetic workflow](https://github.com/HaramMalik/DACS-Integration-Lab/issues/new?template=integration.yml) with an expected outcome and one case that should fail or remain unresolved.

**Private paid pilot** · [Email Haram Malik](mailto:malik@kynesys.xyz?subject=DACS%20pilot%20inquiry) with the workflow, reviewer, success criterion and preferred review date. Agree on scope, data access, fees and delivery terms before engineering begins. Keep credentials and customer records out of public issues and email.

[Engineering services](Portfolio/SERVICES.md) · [Commercial scope](Portfolio/COMMERCIAL.md) · [Contributing](CONTRIBUTING.md) · [Security reports](Portfolio/SECURITY.md)

The [MIT license](LICENSE) excludes the Demos website screenshot and branding. The upstream fixture has its [own MIT notice](fixtures/LICENSE).

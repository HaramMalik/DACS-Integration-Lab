# DACS Integration Lab

**Prove an agent received the exact file it requested.**

For payment platforms, agent marketplaces, and teams delivering digital reports or data: test whether a reviewer can verify which archive and version arrived, rather than relying on a delivery status alone.

**[Run the Council kit replay](https://github.com/HaramMalik/DACS-Integration-Lab/blob/8fdc1e6ac48fcef79ef8a5502d6b8a3de1dd98e7/Evidence/council-kit-preflight/README.md)** · **[Request a DACS integration privately](mailto:malik@kynesys.xyz?subject=DACS%20integration%20request%20%5BGitHub%5D&body=Organization%3A%0AWorkflow%20to%20integrate%3A%0AWhat%20can%E2%80%99t%20you%20verify%20today%3F%0AWho%20owns%20or%20reviews%20this%20workflow%3F%0AWhat%20would%20a%20successful%20pilot%20prove%3F%0A%0APlease%20don%E2%80%99t%20include%20credentials%20or%20private%20customer%20records.)**

## See the proof

The Council kit preflight passed **11 Lab checks**. A signed Lab receipt for the exact ZIP fulfilled the local v2 request; a valid receipt for the Lab’s synthetic v1 left that request open. The replay also rejected altered bytes, invalid signatures, and receipts presented for the wrong request.

Get [Council’s pinned public ZIP and the replay instructions](https://github.com/HaramMalik/DACS-Integration-Lab/blob/8fdc1e6ac48fcef79ef8a5502d6b8a3de1dd98e7/Evidence/council-kit-preflight/README.md), then run this from `Evidence/council-kit-preflight` in a local checkout with Python 3 and OpenSSL 3:

```sh
python3 -B council_preflight.py /path/to/release-record-replay-kit.zip ./replay-output
```

No Council scripts run. This is a **Lab preflight**, not a joint Council test, production deployment, or endorsement.

## Work with us

The source, examples, and self-serve replays are free. For a real workflow, **[request a scoped, paid integration](mailto:malik@kynesys.xyz?subject=DACS%20integration%20request%20%5BGitHub%5D&body=Organization%3A%0AWorkflow%20to%20integrate%3A%0AWhat%20can%E2%80%99t%20you%20verify%20today%3F%0AWho%20owns%20or%20reviews%20this%20workflow%3F%0AWhat%20would%20a%20successful%20pilot%20prove%3F%0A%0APlease%20don%E2%80%99t%20include%20credentials%20or%20private%20customer%20records.)**. Tell us what you deliver, what you can’t verify today, who owns or reviews the workflow, and what would count as a pass. A typical scope starts with one workflow: bind a receipt to the observed delivery, test a valid case and a mismatch, and hand off the verifier and runbook. Deployment and ongoing support are scoped separately. Don’t send credentials or customer records with the initial inquiry.

[![Demos Network homepage showing the five stages of agentic commerce](docs/demos-network.webp)](https://demos.sh)

<sub>Image from [Demos Network](https://demos.sh). The on-chain receipt shown belongs to the website illustration. This lab runs offline.</sub>

[![CI](https://github.com/HaramMalik/DACS-Integration-Lab/actions/workflows/replay.yml/badge.svg?branch=main)](https://github.com/HaramMalik/DACS-Integration-Lab/actions/workflows/replay.yml)
[![DACS v0.1](https://img.shields.io/badge/DACS-v0.1-2B36D9)](docs/standard.md)
[![Prototype](https://img.shields.io/badge/maturity-prototype-FF4808)](docs/roadmap.md)
[![MIT](https://img.shields.io/badge/license-MIT-14172E)](LICENSE)

Reproducible evidence for the [Demos Agent Commerce Standards (DACS)](https://github.com/DACS-Agent-commerce/DACS-Standard). Run an offline verification, inspect cryptographic receipts and learn what evidence a live settlement would require.


**Maintained by [Haram Malik](https://github.com/HaramMalik)** · AI Infra Architect @Demos Network · [malik@kynesys.xyz](mailto:malik@kynesys.xyz) · [LinkedIn](https://www.linkedin.com/in/harammalik/)

[Official DACS standard](https://github.com/DACS-Agent-commerce/DACS-Standard) · [Demos Network](https://demos.sh) · [Architecture](docs/architecture.md) · [Roadmap](docs/roadmap.md) · [Changes](CHANGELOG.md)

## Start here

| Your goal | First step |
| --- | --- |
| Evaluate the evidence | [Inspect the signed fixture](fixtures/lifecycle.json) and [compare expected results](docs/lifecycle.txt) |
| Reproduce the exact-delivery test | [Run the 11-check Council kit preflight](https://github.com/HaramMalik/DACS-Integration-Lab/blob/8fdc1e6ac48fcef79ef8a5502d6b8a3de1dd98e7/Evidence/council-kit-preflight/README.md) |
| Assess a Demos Network integration | [Review the five substrate requirements](docs/standard.md#demos-integration-boundaries) |
| Scope a pilot | [Describe one synthetic workflow](#explore-an-integration) and define the pass criterion |

## [Evidence](Evidence/)

| System | Review question |
| --- | --- |
| [Council public kit](https://github.com/HaramMalik/DACS-Integration-Lab/blob/8fdc1e6ac48fcef79ef8a5502d6b8a3de1dd98e7/Evidence/council-kit-preflight/README.md) | Does the received ZIP fulfill the requested version, without treating an older release as current? |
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

**For private commercial inquiries**, [request a DACS integration](mailto:malik@kynesys.xyz?subject=DACS%20integration%20request%20%5BGitHub%5D&body=Organization%3A%0AWorkflow%20to%20integrate%3A%0AWhat%20can%E2%80%99t%20you%20verify%20today%3F%0AWho%20owns%20or%20reviews%20this%20workflow%3F%0AWhat%20would%20a%20successful%20pilot%20prove%3F%0A%0APlease%20don%E2%80%99t%20include%20credentials%20or%20private%20customer%20records.).

[See how a review progresses to a pilot and deployment](docs/roadmap.md). Commercial terms and client implementations stay outside this repository.

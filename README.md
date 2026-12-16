# DACS Integration Lab

![Demos Agent Commerce Standards · Independent engineering lab](docs/header.svg)

**Haram Malik** · AI infrastructure and technical partnerships · [Contact](mailto:malik@kynesys.xyz)

Reproducible DACS integrations, verifiable AI agent infrastructure, cryptographic receipts and interoperability research.

This independent lab explores the [Demos Network](https://demos.network) ecosystem and the [Demos Agent Commerce Standards](https://github.com/DACS-Agent-commerce/DACS-Standard). The upstream project defines conformance. This repository contains a **prototype** with synthetic data. No partner endorsement or live deployment is claimed.

## Start with one order

An agent has approval to deliver order 1 to A. The service reports A, but a separate observation shows B. Can a reviewer catch the discrepancy without reading the order contents?

Run these commands from the repository root with Python 3.10 or later. No dependencies, credentials or network access are needed.

```sh
python3 examples/receipt.py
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

Each record also carries an order ID. Even a matching destination fails reconciliation when the observation belongs to another order. This example assumes reliable inputs and does not authenticate them.

## Engineering notes

- [Architecture and evidence boundaries](docs/architecture.md) explains the model and its limits.
- [Roadmap](docs/roadmap.md) describes what would justify a pilot.
- [Contributing](CONTRIBUTING.md) covers test cases and evidence.
- [MIT license](LICENSE) applies to the lab.

## Explore an integration

[Propose a synthetic workflow](https://github.com/HaramMalik/DACS-Integration-Lab/issues/new?template=integration.yml) if you have repository access. For private scoping, [email Haram](mailto:malik@kynesys.xyz?subject=DACS%20integration%20inquiry). Describe one approved action, the result you can observe and a measurable acceptance criterion. Leave out credentials and customer records.

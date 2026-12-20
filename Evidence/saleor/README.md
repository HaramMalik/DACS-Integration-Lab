<a href="https://github.com/saleor"><img align="right" src="https://avatars.githubusercontent.com/u/13796165?v=4" width="72" alt="Saleor on GitHub"></a>

# Saleor evidence

**Have two units of the same order line actually been fulfilled?**

Replaying a one-unit fulfillment line left a two-unit order line partial. A distinct second line completed it.

[Product reference](https://docs.saleor.io/api-reference/orders/objects/fulfillment-line) · [Inputs and expected decisions](replay.py) · [Regression tests](../../tests/test_workflow_decisions.py)

## Reproduce 6 cases

Run from the repository root with Python 3.10 or later.

```sh
python3 Evidence/saleor/replay.py
python3 -m unittest discover -s tests -p test_workflow_decisions.py -v
```

## What this establishes

The independent decision rules use normalized synthetic records. The approved quantity is two. This snapshot assumes active fulfillment lines only. It does not model returns, cancellations or physical delivery. No provider calls, endorsements, production integration or Demos transactions are claimed.

For a [DACS](https://github.com/DACS-Agent-commerce/DACS-Standard) pilot, compare two reviewers’ decisions and elapsed review time on an anonymized history and a mismatched record. The [signed lifecycle](../lifecycle.mjs) uses separate data.

<sub>Profile image from [Saleor on GitHub](https://github.com/saleor).</sub>

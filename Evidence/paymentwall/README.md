<a href="https://github.com/paymentwall"><img align="right" src="https://avatars.githubusercontent.com/u/5666029?v=4" width="72" alt="Paymentwall on GitHub"></a>

# Paymentwall evidence

**Can a retry credit the same purchase twice?**

A repeated type 0 pingback counted once. A type 2 reversal for a different product went to review.

[Product reference](https://docs.paymentwall.com/reference/pingback-home) · [Inputs and expected decisions](replay.py) · [Regression tests](../../tests/test_workflow_decisions.py)

## Reproduce 6 cases

Run from the repository root with Python 3.10 or later.

```sh
python3 Evidence/paymentwall/replay.py
python3 -m unittest discover -s tests -p test_workflow_decisions.py -v
```

## What this establishes

The independent decision rules use normalized synthetic records. The local ledger starts empty for one reference, buyer and product. It does not validate pingback signatures, handle every pingback type or move funds. No provider calls, endorsements, production integration or Demos transactions are claimed.

For a [DACS](https://github.com/DACS-Agent-commerce/DACS-Standard) pilot, compare two reviewers’ decisions and elapsed review time on an anonymized history and a mismatched record. The [signed lifecycle](../lifecycle.mjs) uses separate data.

<sub>Profile image from [Paymentwall on GitHub](https://github.com/paymentwall).</sub>

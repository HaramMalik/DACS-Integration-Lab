<a href="https://github.com/didit-protocol"><img align="right" src="https://avatars.githubusercontent.com/u/131235139?v=4" width="72" alt="Didit on GitHub"></a>

# Didit evidence

**Can a previous identity session satisfy a new request?**

A prior approval for the same user and workflow did not satisfy a request tied to a newer session.

[Product reference](https://docs.didit.me/integration/sdks) · [Inputs and expected decisions](replay.py) · [Regression tests](../../tests/test_workflow_decisions.py)

## Reproduce 6 cases

Run from the repository root with Python 3.10 or later.

```sh
python3 Evidence/didit/replay.py
python3 -m unittest discover -s tests -p test_workflow_decisions.py -v
```

## What this establishes

The independent decision rules use normalized synthetic records. All identifiers are fictitious. This comparison assumes a trusted session mapping. It performs no identity checks, biometric processing or compliance assessment. No provider calls, endorsements, production integration or Demos transactions are claimed.

For a [DACS](https://github.com/DACS-Agent-commerce/DACS-Standard) pilot, compare two reviewers’ decisions and elapsed review time on an anonymized history and a mismatched record. The [signed lifecycle](../lifecycle.mjs) uses separate data.

<sub>Profile image from [Didit on GitHub](https://github.com/didit-protocol).</sub>

<a href="https://github.com/civicteam"><img align="right" src="https://avatars.githubusercontent.com/u/17053887?v=4" width="72" alt="Civic on GitHub"></a>

# Civic evidence

**Does a permitted MCP call have a matching response?**

A permitted tool call stayed open without its own response. A response from another call could not close it.

[Product reference](https://docs.civic.com/labs/concepts/hooks) · [Inputs and expected decisions](replay.py) · [Regression tests](../../tests/test_workflow_decisions.py)

## Reproduce 7 cases

Run from the repository root with Python 3.10 or later.

```sh
python3 Evidence/civic/replay.py
python3 -m unittest discover -s tests -p test_workflow_decisions.py -v
```

## What this establishes

The independent decision rules use normalized synthetic records. The expected tool and call ID are trusted inputs. A matching response cannot establish that a downstream order settled or arrived. No provider calls, endorsements, production integration or Demos transactions are claimed.

For a [DACS](https://github.com/DACS-Agent-commerce/DACS-Standard) pilot, compare two reviewers’ decisions and elapsed review time on an anonymized history and a mismatched record. The [signed lifecycle](../lifecycle.mjs) uses separate data.

<sub>Profile image from [Civic on GitHub](https://github.com/civicteam).</sub>

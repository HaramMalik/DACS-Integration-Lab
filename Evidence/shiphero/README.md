# ShipHero evidence

**Can one shipped parcel close a split order?**

Two updates for one parcel left the split order open. Only the two expected parcels together satisfied the shipment check.

[Product reference](https://software-help.shiphero.com/hc/en-us/articles/4419346027661-Overview-Pending-Shipments-Report) · [Inputs and expected decisions](replay.py) · [Regression tests](../../tests/test_workflow_decisions.py)

```mermaid
flowchart LR
  A[Split order] --> B[Parcel A shipped]
  A --> C[Parcel B pending]
  B --> D[Order still open]
  C --> D
```

## Reproduce 6 cases

Run from the repository root with Python 3.10 or later.

```sh
python3 Evidence/shiphero/replay.py
python3 -m unittest discover -s tests -p test_workflow_decisions.py -v
```

## What this establishes

The independent decision rules use normalized synthetic records. The package list is fixed in advance. The replay does not infer recipient delivery from shipment or model repacking. No provider calls, endorsements, production integration or Demos transactions are claimed.

For a [DACS](https://github.com/DACS-Agent-commerce/DACS-Standard) pilot, compare two reviewers’ decisions and elapsed review time on an anonymized history and a mismatched record. The [signed lifecycle](../lifecycle.mjs) uses separate data.

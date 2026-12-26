# From technical review to deployment

Start with one action. For example, an agent is authorized to deliver order 1 to A. A useful test checks that an observation for order 2 cannot confirm delivery of order 1, even when the destination matches.

| Stage | Evidence needed to advance |
| --- | --- |
| Recorded evidence | Inspect the [published results](lifecycle.txt) for this case. |
| External review | A reviewer checks the published scope and identifies any evidence still needed. |
| Discovery | Identify who owns the workflow, what decision the evidence supports and which records are available. |
| Pilot agreement | Both sides confirm the owner, test scope, allowed data, pass criteria and review date in writing. |
| Integration | Reconcile a permitted test run with an independent observation and record unresolved cases. |
| Deployment | Obtain dated confirmation from the partner for the environment and workflow deployed. |
| Ongoing support | Agree on support responsibilities, escalation contacts and review frequency if needed. |

## How to start

[Open a public request with synthetic data](https://github.com/HaramMalik/DACS-Integration-Lab/issues/new?template=integration.yml) or [discuss a pilot privately](mailto:malik@kynesys.xyz?subject=DACS%20pilot%20inquiry).

The repository demonstrates local prototypes. A review does not establish a pilot commitment. Keep letters of intent, pricing, private data and implementation details outside public issues and commits.

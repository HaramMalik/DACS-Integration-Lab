<a href="https://github.com/agentmail-to"><img align="right" src="https://avatars.githubusercontent.com/u/192555352?v=4" width="72" alt="AgentMail GitHub profile"></a>

# AgentMail delivery evidence

**Can a delivery event for one recipient close another recipient’s order?** In this offline replay, no. A second message in the same thread also cannot close the first. An agent reviewing a dispute can see what remains unconfirmed.

[AgentMail’s event guide](https://docs.agentmail.to/events) distinguishes dispatch, receiving-server acceptance and bounces. Server acceptance alone cannot establish inbox placement, reading, purchase acceptance or fulfillment.

## Reproduce the twelve decisions

From this revision’s repository root with Python 3.10+:

```sh
python3 Evidence/agentmail/replay.py
python3 -m unittest discover -s tests -p test_agentmail_evidence.py -v
```

[Inputs and rules](replay.py) · [Expected decisions](expected.txt) · [Regression test](../../tests/test_agentmail_evidence.py)

| Synthetic history | Decision for the intended recipient |
| --- | --- |
| Sent to A, delivery for B | Sent only |
| Same thread, another message delivered | Sent only for the original message |
| A accepted, B bounced | A’s server accepted |
| Delivery and bounce for A, either order | Review conflicting outcomes |
| Repeated identical event | Same result |
| Same event ID, changed outcome | Review ID conflict |

## Scope and next test

The local rules match inbox, thread, message and exact recipient against a trusted mapping. They assume correctly shaped, authenticated input. They do not validate webhook signatures or bind an actual order. The shortened synthetic fixtures contain no live mail. This is independent application evidence, with no claim of an AgentMail integration, defect, certification or Demos network transaction.

For a [DACS](https://github.com/DACS-Agent-commerce/DACS-Standard) pilot, connect one redacted order to the approved recipient and message. Have a second reviewer reproduce the outcome and measure review time. Keep addresses and message bodies private. Test a report commitment on Demos testnet only with approval.

<sub>Image from [AgentMail on GitHub](https://github.com/agentmail-to). Independent lab work. No endorsement implied.</sub>

<a href="https://github.com/rye-com"><img align="right" src="https://avatars.githubusercontent.com/u/111555202?v=4" width="72" alt="Rye GitHub profile"></a>

# Did the agent pay, did the merchant confirm, and did anything ship?

An independent, synthetic review exercise for a Rye-style checkout. A payment record alone leaves order status unknown. Even with a tracking update, delivery remains unproven.

**Try the equal-price case.** Two agents each report a 25 USDC payment. Only B has an order confirmation. When reviewing A, the example flags B’s records and leaves A’s order unconfirmed. It never matches orders by amount alone.

## Replay in under a minute

From the root of this revision, with Python 3.10+ and no dependencies, credentials or network access:

```sh
python3 Evidence/rye/replay.py
python3 -m unittest discover -s tests -p test_rye_replay.py -v
```

[Inputs and rules](replay.py) · [Nine expected decisions](expected.txt) · [CI comparison](../../tests/test_rye_replay.py)

The two conflicting histories deliberately produce the same review flag regardless of arrival order. The duplicate flag means an identical normalized row repeated, not a second charge. A failed order says nothing about a refund.

## Source and limits

[Rye’s x402 overview](https://rye.com/products/x402) describes payment and merchant checkout. Its [merchant catalog guide](https://rye.com/blog/commissioned-merchant-catalog-developer-guide) distinguishes checkout_intent.completed, checkout_intent.order_failed and shipment.updated. This exercise borrows the event names only. The reference, payment label and value are invented local fields. It does not assume x402 exposes those webhooks directly.

This is an application-level illustration for [DACS](https://github.com/DACS-Agent-commerce/DACS-Standard) settlement and verification. It assumes a trusted upstream mapping to an intent. It does not authenticate messages, verify chain settlement, implement the DACS spec, or establish a Rye defect or partnership. No live purchases or Demos writes. The [signed lifecycle replay](../lifecycle.mjs) uses separate data.

## Proposed pilot

Take one redacted order history with an approval, a payment reference and a merchant outcome. Compare review time against the current process. A second reviewer should reproduce the decision, catch a swapped reference and mark missing delivery evidence unknown. With approval, test a digest of the report on Demos testnet. A digest verifies the report’s integrity, not the truth of the source events.

<sub>Image from [Rye on GitHub](https://github.com/rye-com). Independent lab work. No endorsement implied.</sub>

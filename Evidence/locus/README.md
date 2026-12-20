<a href="https://github.com/locus-technologies"><img align="right" src="https://avatars.githubusercontent.com/u/235205698?v=4" width="72" alt="Locus GitHub profile"></a>

# Can a valid payment event be paired with the wrong order?

Independent offline replay based on the [Locus Checkout merchant documentation](https://docs.paywithlocus.com/checkout/for-merchants). No live requests, credentials, customer data or funds. No affiliation or product defect implied.

## Reproduce the five cases

Run Python 3.10+ with assertions enabled from this directory.

```sh
python3 test_locus.py
```

Compare the five printed lines with expected.txt. The script uses a public synthetic HMAC key and two same-value events for 25 USDC. It checks the raw body before comparing the checkout session and merchant order with the expected pair.

| Input | Expected decision |
| --- | --- |
| Event 1 with order 1 | match |
| Event 2 with order 1 | mismatch |
| Event 2 with order 2 | match |
| Event 1 repeated with order 1 | duplicate |
| Amount changed to 29 while retaining the earlier MAC | invalid signature |

The mismatched event remains usable for its correct order. The duplicate check uses process-local memory. The altered amount tests message integrity only. This does not check an independently signed amount against a budget. The replay does not implement a production webhook endpoint or prove settlement, fulfillment, delegated authority, DACS conformance or network anchoring.

## Separate DACS evidence

The [Integration Lab lifecycle example](https://github.com/HaramMalik/DACS-Integration-Lab/blob/69675bd6cb0847bf24ccabf7230f16fa5889fe90/examples/lifecycle.mjs) verifies a different fixture. From a checkout of that revision run `node Evidence/lifecycle.mjs` with Node 22 or 24. Compare with [expected results](https://github.com/HaramMalik/DACS-Integration-Lab/blob/69675bd6cb0847bf24ccabf7230f16fa5889fe90/docs/lifecycle.txt). The two examples are independent.

## Proposed next test

On one redacted workflow, link approval, payment and fulfillment to the same order. Report missing evidence separately. Compare manual review time against replay time and have a second reviewer check a report digest against a Demos testnet reference. These steps have not been run.

<sub>Image from [Locus on GitHub](https://github.com/locus-technologies). Independent lab work. No endorsement implied.</sub>

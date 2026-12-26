# Can a valid payment event be paired with the wrong order?

A valid event for a different order failed the match. The five offline cases also distinguish a duplicate from a signature failure. [Test outcomes](expected.txt)

| Input | Expected decision |
| --- | --- |
| Event 1 with order 1 | match |
| Event 2 with order 1 | mismatch |
| Event 2 with order 2 | match |
| Event 1 repeated with order 1 | duplicate |
| Amount changed to 29 while retaining the earlier MAC | invalid signature |

[Evidence index](../../Evidence/README.md) · [Private engineering](../../Portfolio/SERVICES.md)

# Independent live HTTP handoff for the JieGou use case

**Ran 23 December 2026 at 08:43 UTC. Six checks passed.** A sender transmitted the actual contents of a synthetic report to a separate HTTP receiver process on the same machine. The receiver hashed the bytes it actually read and signed a receipt. The verifier matched that receipt to the prior signed approval, exact file, expected destination, delivery ID, and pinned receiver key. This is a DACS Lab demonstration, not JieGou's infrastructure or a customer deployment.

| Check | Observed result |
| --- | --- |
| Correct report delivered | Verified |
| Different report delivered | File mismatch |
| Confirmation withheld from the verifier | Outcome unknown |
| Valid confirmation from another delivery | Wrong delivery |
| Confirmation from an untrusted key | Not verified |
| Confirmation edited after signing | Not verified |

## Reproduce and inspect

- Run `node live-handoff.mjs` with Node 24 from this directory; it starts a separate receiver process on loopback and creates a fresh evidence JSON on stdout.
- Replay the captured signed approval and receipt records offline: `node live-handoff.mjs --verify live-handoff-evidence.json`.
- [Captured records and public keys](./live-handoff-evidence.json). The ephemeral lab keys come from the test launcher, not from the signed receipt; they have no authority outside the demo. The offline copy shows the signatures agree with the supplied demo keys, not independent proof of the demo host or wall-clock time.
- [Original JieGou fixture replay](./README.md). The live run goes further than that fixture by generating the receiver confirmation from an actual HTTP transfer. It used synthetic files and separate processes on a single host. It did not contact JieGou, publish into an external account, or establish customer acceptance or business outcome.

## Application to one real JieGou workflow

Keep the existing JieGou run receipt. Obtain one authorized, redacted run and its verification reference; separately obtain confirmation from the destination of the exact bytes and correlate it to the same run. The destination must provide a trustworthy confirmation; DACS cannot infer delivery from silence or substitute a later copy for the received bytes.

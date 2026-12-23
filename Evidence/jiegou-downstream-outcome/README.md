# DACS downstream outcome evidence · JieGou lab replay

**Result: 11 checks passed.** The replay links a workflow approval to a separate confirmation of receipt for the same exact artifact. A missing confirmation stays **unknown**, not delivered. A confirmation for the wrong file, run, destination, or issuer does not pass.

- **Source input:** [JieGou's published Evidence Schema v1.1 test vector](https://github.com/JieGouAI/evidence-verifier/blob/d1a1043d505aea4c7313dc3b3cdaf7840e988236/docs/EVIDENCE-SCHEMA-v1.md) supplies a synthetic approval event, not a production work receipt. The replay reproduces the published event hash; JieGou's pinned upstream canonicalization reproduced it separately.
- **What DACS adds:** A receiver-side confirmation links the verified run reference, destination, exact artifact digest, and reported result. The existing JieGou audit chain is not replaced or re-signed. A delivery confirmation is not proof of business impact or customer acceptance.
- **Read-only Showroom cross-check:** JieGou's hosted [Showroom](https://showroom.jiegou.ai/) uses synthetic data. Its [published scene data](https://showroom.jiegou.ai/data/scenes.json) returned a draft pending approval for `TKT-050` with no independent destination confirmation. Outcome: unknown. No action was sent.
- **Limits:** The Lab uses synthetic destination confirmations and ephemeral test signing keys. It does not claim a live customer run, an actual receiver signature from JieGou, or DACS production integration.

## Reproduce

From the repository root with Node 24, run `node Evidence/jiegou-downstream-outcome/replay.mjs`.

Verified: published approval vector, signed downstream receipt and exact bytes, missing confirmation, wrong artifact, wrong run, wrong destination, wrong issuer, explicit delivery failure, changed source event, backdated confirmation, and signed DACS outcome-link replay.

## Next step

Confirm whether one JieGou customer still needs this handoff. For a bounded pilot, use one authorized and redacted real run export with its verification reference, plus confirmation from the destination showing exactly what arrived. Verify both sources separately, then test the link.

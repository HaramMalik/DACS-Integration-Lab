# Verification boundaries

At revision `584d8a84a16e4dfa534aaddc808c2a68ad552cc7`, the legacy offline fixture passed five hash checks and seven top-level signature checks. The replay rejected a missing stage, reordered stages, a wrong signing domain, an edited amount, an altered bundle with a recalculated hash and a repeated signer.

The fixture has empty vet and settlement arrays. Its signatures alone cannot prove signer authority, complete external references, payment finality or current conformance.

[Historical results](lifecycle.txt) · [DACS Standard](https://github.com/DACS-Agent-commerce/DACS-Standard)

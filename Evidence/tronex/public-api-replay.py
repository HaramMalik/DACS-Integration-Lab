"""Offline evidence from the public Tronex /cost and /buyenergy examples."""
import json
import re
from pathlib import Path
from tempfile import TemporaryDirectory
from verify import enc, sha, ssl

def evaluate(sample):
    order = sample["rental"]
    matching = [x for x in sample["estimate"]["data"] if x["address"] == order["target"]]
    estimate_matches = len(matching) == 1 and matching[0]["need_energy"] == order["volume"]
    return {
        "estimate": "matches_documented_rental" if estimate_matches else "does_not_match",
        "order_status": order["status"],
        "quoted_total_present": order["summa"] is not None,
        "full_transaction_hash_present": bool(re.fullmatch(r"[a-fA-F0-9]{64}", order["txid"])),
        "payment": "unverified_no_booked_debit_in_example",
        "delivery": "unverified_no_confirmed_chain_record",
    }

def main():
    sample = json.loads(Path(__file__).with_name("public-api-samples.json").read_bytes())
    result = evaluate(sample)
    assert result == {
        "estimate": "matches_documented_rental",
        "order_status": "Pending",
        "quoted_total_present": False,
        "full_transaction_hash_present": False,
        "payment": "unverified_no_booked_debit_in_example",
        "delivery": "unverified_no_confirmed_chain_record",
    }
    print("PASS: public estimate matches the documented rental; payment and delivery stay unverified")
    for field, value in [("volume", 130000), ("target", "unmatched-example-wallet")]:
        changed = {**sample, "rental": {**sample["rental"], field: value}}
        assert evaluate(changed)["estimate"] == "does_not_match"
        print(f"PASS: synthetic change to {field} does not match the estimate")
    with TemporaryDirectory() as td:
        p = Path(td)
        signing_key, public_key = p / "test.pem", p / "public.pem"
        raw, signature = p / "receipt.json", p / "receipt.sig"
        receipt = {"type": "DACS Lab documentation replay", "inputs_digest": sha(enc(sample)), "findings": result}
        raw.write_bytes(enc(receipt))
        assert ssl("genpkey", "-algorithm", "ED25519", "-out", signing_key)
        assert ssl("pkey", "-in", signing_key, "-pubout", "-out", public_key)
        assert ssl("pkeyutl", "-sign", "-rawin", "-inkey", signing_key, "-in", raw, "-out", signature)
        def verify():
            return ssl("pkeyutl", "-verify", "-rawin", "-pubin", "-inkey", public_key, "-in", raw, "-sigfile", signature)
        assert verify()
        print("PASS: signed Lab receipt verifies")
        receipt["findings"]["payment"] = "verified"
        raw.write_bytes(enc(receipt))
        assert not verify()
        print("PASS: false payment claim added after signing invalidates receipt")
    print("5/5 offline checks passed; no Tronex request, credential, payment, or live order.")

if __name__ == "__main__":
    main()

import json,re
from pathlib import Path
from tempfile import TemporaryDirectory
from copy import deepcopy
from verify import enc, sha, ssl

# Lab-only normalized records based on the provider's published endpoint sequence.
# Approval, actual debit, observed Energy and observed window are additional evidence,
# not fields claimed to be in Tronex's public API response.
B={"order_id":"demo-order-1","renter":"demo-enterprise","target":"demo-wallet-A",
   "resource":"ENERGY","units":65000,"term":"1h","amount_sun":4500000,"currency":"TRX"}
approval={**B,"intent_id":"demo-approval-1","approver":"demo-renter-key"}
quote={**B,"quote_id":"demo-quote-1"}
debit={"order_id":B["order_id"],"debit_id":"demo-debit-1","renter":B["renter"],
       "amount_sun":B["amount_sun"],"currency":B["currency"],"state":"booked"}
delivery={"order_id":B["order_id"],"target":B["target"],"resource":"ENERGY","observed_energy":65000,
          "observed_window":"1h","staked_balance_sun":12000000,
          "txid":"a"*64,"confirmed":True}
fixture={"approval":approval,"quote":quote,"debit":debit,"delivery":delivery}
record_type="DACS-Lab/tronex-order/v1"

def review(bundle, sig, expected_approval, key, p):
    raw=p/"receipt.json"; s=p/"receipt.sig"
    raw.write_bytes(enc(bundle));s.write_bytes(sig)
    if not ssl("pkeyutl","-verify","-rawin","-pubin","-inkey",key,"-in",raw,"-sigfile",s):
        return "unverified_receipt"
    if bundle["type"]!=record_type or bundle["approval_digest"]!=sha(enc(expected_approval)):
        return "wrong_approval"
    q,d,t=(bundle[k] for k in ("quote","debit","delivery"))
    if q is None or d is None or t is None:return "incomplete"
    if not(q["order_id"]==d["order_id"]==t["order_id"]==expected_approval["order_id"]):
        return "wrong_order"
    keys=("renter","target","resource","units","term","amount_sun","currency")
    if any(q.get(k)!=expected_approval[k] for k in keys):return "outside_approval"
    if d.get("state")!="booked" or not d.get("debit_id"):return "debit_unconfirmed"
    if any(d.get(k)!=q[k] for k in ("renter","amount_sun","currency")):return "debit_mismatch"
    if not t.get("confirmed") or not re.fullmatch(r"[0-9a-f]{64}",t.get("txid","")):return "delivery_unconfirmed"
    if t.get("target")!=q["target"] or t.get("resource")!=q["resource"]:return "wrong_delivery"
    if t.get("observed_energy") is None or t.get("observed_window") is None:return "quantity_or_window_unverified"
    if t["observed_energy"]<q["units"] or t["observed_window"]!=q["term"]:return "delivery_terms_mismatch"
    return "matched_synthetic_order"

def bundle(parts):
    a=parts["approval"]
    return {"type":record_type,"synthetic":True,"approval_digest":sha(enc(a)),
            **{k:parts[k] for k in ("quote","debit","delivery")}}

def cases():
    with TemporaryDirectory() as td:
        p=Path(td); secret=p/"private.pem"; pub=p/"public.pem"
        assert ssl("genpkey","-algorithm","ED25519","-out",secret)
        assert ssl("pkey","-in",secret,"-pubout","-out",pub)
        def sign(b):
            raw=p/"unsigned-input"; s=p/"temporary-signature"
            raw.write_bytes(enc(b))
            assert ssl("pkeyutl","-sign","-rawin","-inkey",secret,"-in",raw,"-out",s)
            return s.read_bytes()
        same=bundle(fixture); official_example=dict(same,delivery={**delivery,"txid":"8a2b3c4d5e6f…","confirmed":False})
        scenarios=[
        ("matching approved rental, debit, and on-chain observation",same,"matched_synthetic_order"),
        ("public example has incomplete transaction hash and pending status",official_example,"delivery_unconfirmed"),
        ("no per-order debit",dict(same,debit=None),"incomplete"),
        ("debit belongs to another order",dict(same,debit={**debit,"order_id":"demo-other"}),"wrong_order"),
        ("quoted amount exceeds approval",dict(same,quote={**quote,"amount_sun":4700000}),"outside_approval"),
        ("booked debit differs from quote",dict(same,debit={**debit,"amount_sun":4400000}),"debit_mismatch"),
        ("debit has not been booked",dict(same,debit={**debit,"state":"pending"}),"debit_unconfirmed"),
        ("delegation uses the wrong wallet",dict(same,delivery={**delivery,"target":"demo-wallet-B"}),"wrong_delivery"),
        ("only staked TRX amount is observed",dict(same,delivery={**delivery,"observed_energy":None}),"quantity_or_window_unverified"),
        ("rental window has no separate evidence",dict(same,delivery={**delivery,"observed_window":None}),"quantity_or_window_unverified"),
        ("measured Energy below approval",dict(same,delivery={**delivery,"observed_energy":60000}),"delivery_terms_mismatch"),
        ]
        for name,b,want in scenarios:
            got=review(b,sign(b),approval,pub,p)
            assert got==want,(name,got,want)
            print(f"PASS | {name} | {got}")
        got=review(dict(same,quote={**quote,"units":1}),sign(same),approval,pub,p)
        assert got=="unverified_receipt",got
        print("PASS | changed recorded units after signing | unverified_receipt")
        print(f"{len(scenarios)+1}/{len(scenarios)+1} offline checks passed. No Tronex order, portal access, or TRON transaction.")
if __name__=="__main__":cases()

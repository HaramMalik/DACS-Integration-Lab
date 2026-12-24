import csv, json
from pathlib import Path
from tempfile import TemporaryDirectory
from verify import enc, ssl, sha

POLICY={
"CancelledButShipped":lambda f: not f["payment_captured"] and f["cancelled_at"] < f["shipped_at"],
"CantDownload":lambda f: f["entitlement_active"] and f["access_result"]=="denied",
"ClientSupportAvailability":lambda f: f["reply_at"] > f["reply_due"],
"CustomerError":lambda f: f["reports_mistake"],
"CustomerSatisfactionIssue":lambda f: f["acknowledged_at"] > f["promised_by"],
"DamagedProduct":lambda f: f["condition"]=="damage_observed",
"DelayedShipping":lambda f: f["dispatched_at"] > f["promised_dispatch_by"],
"DeliveryMissing":lambda f: f["final_status"]=="not_delivered",
"DownloadFailed":lambda f: f["http_status"]>=400 or f["received_bytes"]!=f["expected_bytes"],
"DuplicateOrder":lambda f: len(set(f["settlement_ids"]))>f["approved_purchases"],
"Fraud":lambda f: f["risk_case_state"]=="escalated",
"InstallationFailed":lambda f: f["installer_status"]=="failed",
"MatchPromotionalPrice":lambda f: f["promotion_eligible"] and f["promised_minor"]!=f["billed_minor"],
"MissingItemsFromOrder":lambda f: bool(set(f["agreed_lines"])-set(f["invoiced_lines"])),
"NeverReceived":lambda f: f["ack_status"]=="not_received_reported",
"OrderByMistake":lambda f: f["reports_mistake"],
"OrderedWithoutPermission":lambda f: f["approved_product"]!=f["charged_product"],
"OrderProcessingError":lambda f: f["processing_outcome"]=="error_recorded",
"Price":lambda f: (f["agreed_minor"],f["agreed_currency"])!=(f["charged_minor"],f["charged_currency"]),
"TaxExempt":lambda f: f["exemption_approved"] and f["invoice_tax_minor"]>0,
"TechnicalIssue":lambda f: f["service_health"]=="failure_observed",
"UndeliverableAddress":lambda f: f["dissatisfaction_reported"],
"WrongProduct":lambda f: f["approved_sku"]!=f["ordered_sku"],
}

def run():
    rows=json.loads(Path("cases.json").read_text())
    assert len(rows)==24 and len({r[0] for r in rows})==24
    assert set(POLICY)|{"UnknownReason"}=={r[0] for r in rows}
    results=[]
    with TemporaryDirectory() as td:
        d=Path(td)
        keys={}
        for role in {r[1] for r in rows}|{"unrelated_source"}:
            private=d/(role+".private"); public=d/(role+".public")
            assert ssl("genpkey","-algorithm","ED25519","-out",private)
            assert ssl("pkey","-in",private,"-pubout","-out",public)
            keys[role]=(private,public)

        def sign(record, signer):
            msg=d/"to-sign"; signature=d/"to-sign.sig"
            raw=enc(record); msg.write_bytes(raw)
            assert ssl("pkeyutl","-sign","-rawin","-inkey",keys[signer][0],"-in",msg,"-out",signature)
            return raw,signature.read_bytes(),signer

        def review(row, order, evidence):
            code, role, _, required, _, _, positive, negative, _ = row
            if evidence is None: return "independent_evidence_missing"
            raw,sig,signer=evidence
            msg=d/"verify"; signature=d/"verify.sig"
            msg.write_bytes(raw); signature.write_bytes(sig)
            if not ssl("pkeyutl","-verify","-rawin","-pubin","-inkey",keys[signer][1],"-in",msg,"-sigfile",signature):
                return "signature_not_verified"
            if signer!=role: return "unapproved_evidence_source"
            payload=json.loads(raw)
            if (payload["context"],payload["purchaseId"],payload["order_digest"],payload["reason"]) != ("lab-dispute-evidence/v1",order["purchaseId"],sha(enc(order)),code):
                return "evidence_for_different_case"
            if not set(required).issubset(payload["facts"]):return "independent_evidence_incomplete"
            if code=="UnknownReason":return "reason_unresolved"
            return positive if POLICY[code](payload["facts"]) else negative

        for i,row in enumerate(rows,1):
            code,role,label,fields,y,n,positive,negative,limit=row
            order={"purchaseId":920000+i,"event":"Synthetic purchase reference"}
            base={"context":"lab-dispute-evidence/v1","purchaseId":order["purchaseId"],"order_digest":sha(enc(order)),"reason":code}
            supported={**base,"facts":dict(zip(fields,y))}
            counter={**base,"facts":dict(zip(fields,n))}
            other={**supported,"purchaseId":999999}
            incomplete={**base,"facts":dict(zip(fields[1:],y[1:]))}
            cases=[
                ("matching_supporting_source",sign(supported,role),positive),
                ("matching_counterevidence",sign(counter,role),negative),
                ("paid_order_or_reference_only",None,"independent_evidence_missing"),
                ("wrong_purchase",sign(other,role),"evidence_for_different_case"),
                ("unapproved_source",sign(supported,"unrelated_source"),"unapproved_evidence_source"),
                ("source_missing_required_fields",sign(incomplete,role),"independent_evidence_incomplete"),
            ]
            for name,evidence,want in cases:
                got=review(row,order,evidence)
                assert got==want,(code,name,want,got)
                results.append((code,name,got,"PASS"))
            print(f"{code}: 6/6 | {positive} | limit: {limit}")
    with Path("scenario-results.csv").open("w",newline="") as out:
        w=csv.writer(out);w.writerow(["reason_code","scenario","verdict","result"]);w.writerows(results)
    with Path("reason-matrix.csv").open("w",newline="") as out:
        w=csv.writer(out);w.writerow(["reason_code","test_source_role","hypothetical_source_record","supporting_verdict","counter_verdict","limit"])
        w.writerows([(r[0],r[1],r[2],r[6],r[7],r[8]) for r in rows])
    print(f"{len(results)}/{len(results)} synthetic checks passed across {len(rows)} reason codes.")
if __name__=="__main__":run()

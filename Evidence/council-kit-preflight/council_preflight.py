from pathlib import Path
from datetime import datetime, timezone
import copy, hashlib, io, json, subprocess, sys, tempfile, zipfile
import verify as lab

ZIP_PIN="76a0342ff59fc20b885c15955d6d6c113425a77f0475374785a89c816307f0ce"
MAN_PIN="6f957e8f0a094cf3be5bc0f4667da98e6dbd9981ec4aa21f39975cd7ecf814a8"
SRC="https://huggingface.co/datasets/csoai/gspc-board/resolve/7f3225fb972ed87c0c8ce7d00a03a62e5072acdb/examples/release-record-replay-v1/release-record-replay-kit.zip"
CORE="https://github.com/HaramMalik/DACS-Integration-Lab/blob/5dd3331b2e6107a6514feb589c3ddf79ca547668/Evidence/exact-version-receipts/verify.py"

def run():
    current=Path(sys.argv[1]).read_bytes()
    out=Path(sys.argv[2]);out.mkdir()
    assert lab.sha(current)==ZIP_PIN
    with zipfile.ZipFile(io.BytesIO(current)) as z:
        raw=z.read("DELIVERY_MANIFEST.json")
        assert lab.sha(raw)==MAN_PIN
        manifest=json.loads(raw)["files"]
        assert len(manifest)==13 and len(z.namelist())==14 and set(z.namelist())==set(manifest)|{"DELIVERY_MANIFEST.json"}
        assert all(len(z.read(n))==v["bytes"] and lab.sha(z.read(n))==v["sha256"] for n,v in manifest.items())
    checks=[]
    def check(name,actual,expected):
        if actual!=expected:raise AssertionError((name,actual,expected))
        checks.append(f"PASS | {name} | {actual}")
    check("Council ZIP fingerprint",lab.sha(current),ZIP_PIN)
    check("Council raw manifest fingerprint",lab.sha(raw),MAN_PIN)
    check("Council manifest file count and integrity",len(manifest),13)
    with tempfile.TemporaryDirectory() as base, tempfile.TemporaryDirectory() as secret:
        lab.P=Path(base)
        lab.build()
        older=(lab.P/"evidence-demo-v1.zip").read_bytes()
        older_manifest=lab.load("expected-releases.json")["releases"]["v1"]["manifest_sha256"]
        original=lab.verify
        # Keep the pinned receipt checks. Add only the exact Council v2 fixture layout.
        src=Path(lab.__file__).read_text()
        marker='        if sorted(z.namelist())!=["manifest.json","report.txt"]: return "BAD_ARCHIVE_LAYOUT"'
        branch="""        if r["received_version"]=="v2" and "DELIVERY_MANIFEST.json" in z.namelist():
            files = json.loads(z.read("DELIVERY_MANIFEST.json"))["files"]
            if len(z.namelist())!=len(files)+1 or set(z.namelist())!=set(files)|{"DELIVERY_MANIFEST.json"}:
                return "BAD_ARCHIVE_LAYOUT"
            mb=z.read("DELIVERY_MANIFEST.json")
            if sha(mb)!=r["manifest_sha256"] or sha(mb)!=expected["manifest_sha256"]:
                return "MANIFEST_DIGEST_MISMATCH"
            if any(len(z.read(n))!=v["bytes"] or sha(z.read(n))!=v["sha256"] for n,v in files.items()):
                return "MANIFEST_CONTENT_MISMATCH"
            return "REQUEST_FULFILLED" if r["received_version"]==requested else "OLDER_VERSION_REQUEST_OPEN"
"""
        assert src.count(marker)==1
        ns={"__file__":lab.__file__,"__name__":"local_council_adapter"}
        exec(compile(src.replace(marker,branch+marker),"local_council_adapter.py","exec"),ns)
        ns["P"]=out.resolve()
        validate=ns["verify"]
        releases={"v2":{"archive_sha256":ZIP_PIN,"manifest_sha256":MAN_PIN},"v1":{"archive_sha256":lab.sha(older),"manifest_sha256":older_manifest}}
        catalog={"context":lab.CTX,"pack_id":"evidence-demo","releases":releases}
        (out/"expected-releases.json").write_bytes(lab.enc(catalog))
        (out/"lab-synthetic-v1.zip").write_bytes(older)
        key=Path(secret)/"receiver-private.pem"
        pub=out/"receiver-public.pem"
        assert lab.ssl("genpkey","-algorithm","ED25519","-out",key)
        assert lab.ssl("pkey","-in",key,"-pubout","-out",pub)
        der=subprocess.check_output(["openssl","pkey","-pubin","-in",str(pub),"-outform","DER"])
        fp=lab.sha(der)
        def sign(case,v):
            receipt=lab.enc({"context":lab.CTX,"pack_id":"evidence-demo","delivery_id":"evidence-demo-"+case,"requested_version":"v2","received_version":v,**releases[v],"received_at":datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00","Z"),"receiver_key_id":"test-receiver-1","scope":"receipt-only","synthetic":True})
            f=out/f"{case}.receipt.json"; f.write_bytes(receipt)
            assert lab.ssl("pkeyutl","-sign","-rawin","-inkey",key,"-in",f,"-out",out/f"{case}.sig")
            return receipt
        current_receipt=sign("correct","v2")
        old_receipt=sign("older","v1")
        check("Exact Council ZIP, locally labeled v2",validate("correct",current),"REQUEST_FULFILLED")
        check("Lab synthetic v1 with its own valid receipt",validate("older",older),"OLDER_VERSION_REQUEST_OPEN")
        check("Lab synthetic v1 paired with v2 receipt",validate("correct",older),"ARCHIVE_DIGEST_MISMATCH")
        check("Exact ZIP with appended bytes",validate("correct",current+b"x"),"ARCHIVE_DIGEST_MISMATCH")
        changed=json.loads(current_receipt);changed["received_version"]="v1"
        check("Receipt edited after signing",validate("correct",current,receipt=lab.enc(changed)),"INVALID_SIGNATURE")
        check("Signature from different case",validate("correct",current,sig=(out/"older.sig").read_bytes()),"INVALID_SIGNATURE")
        check("Receipt used for another request context",validate("correct",current,delivery="another-delivery"),"WRONG_CONTEXT")
        wrong=copy.deepcopy(catalog);wrong["releases"]["v2"]["manifest_sha256"]="0"*64
        check("Archive correct but independently pinned manifest wrong",validate("correct",current,catalog=wrong),"MANIFEST_DIGEST_MISMATCH")
    assert not key.exists()
    report="\n".join(["Council ZIP / DACS Lab preflight",f"Council source: {SRC}",f"Pinned DACS verifier: {CORE}",
         "Scope: exact public Council ZIP used as a local v2 fixture, with our own synthetic v1 control.",
         "No Council v1 archive was used, and Council did not sign our receipts. This is not the joint comparison.",
         "Archive was read as data. No Council scripts were run during this preflight. No external write, payment, production access or data.",
         "Disposable local key used only for these receipts; private key deleted. Not an agreed joint-test key.",
         "Local receiver public-key fingerprint (SHA-256 of DER SPKI): "+fp,""]+checks+[f"\n{len(checks)}/{len(checks)} checks passed."])
    (out/"RESULTS.txt").write_text(report+"\n"); print(report)
if __name__=="__main__": run()

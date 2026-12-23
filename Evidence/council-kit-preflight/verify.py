import hashlib, io, json, pathlib, subprocess, tempfile, zipfile
P=pathlib.Path(__file__).resolve().parent
CTX="DACS-synthetic-pilot/v1"
def enc(x):
    return (json.dumps(x,sort_keys=True,separators=(",",":"),ensure_ascii=True)+"\n").encode()
def sha(b): return hashlib.sha256(b).hexdigest()
def ssl(*a): return subprocess.run(["openssl",*map(str,a)],stdout=subprocess.PIPE,stderr=subprocess.PIPE).returncode == 0
def dump(n,x): (P/n).write_bytes(enc(x))
def load(n): return json.loads((P/n).read_bytes())
def build():
    releases={}
    for v in ("v1","v2"):
        report=f"Synthetic evidence-pack report {v}. No real data.\n".encode()
        manifest=enc({"version":v,"files":{"report.txt":sha(report)}})
        archive=P/f"evidence-demo-{v}.zip"
        with zipfile.ZipFile(archive,"w",compression=zipfile.ZIP_STORED) as z:
            z.writestr(zipfile.ZipInfo("report.txt",(2020,1,1,0,0,0)),report)
            z.writestr(zipfile.ZipInfo("manifest.json",(2020,1,1,0,0,0)),manifest)
        releases[v]={"archive_sha256":sha(archive.read_bytes()),"manifest_sha256":sha(manifest)}
    dump("expected-releases.json",{"context":CTX,"pack_id":"evidence-demo","releases":releases})
    with tempfile.TemporaryDirectory() as td:
        key=pathlib.Path(td)/"private.pem"
        if not ssl("genpkey","-algorithm","ED25519","-out",key) or not ssl("pkey","-in",key,"-pubout","-out",P/"receiver-public.pem"):
            raise RuntimeError("OpenSSL could not generate/export the test key")
        for case,v in (("correct","v2"),("older","v1")):
            dump(f"{case}.receipt.json",{"context":CTX,"pack_id":"evidence-demo","delivery_id":"evidence-demo-"+case,"requested_version":"v2","received_version":v,**releases[v],"received_at":"2026-01-01T00:00:00Z","receiver_key_id":"test-receiver-1","scope":"receipt-only","synthetic":True})
            if not ssl("pkeyutl","-sign","-rawin","-inkey",key,"-in",P/f"{case}.receipt.json","-out",P/f"{case}.sig"):
                raise RuntimeError("OpenSSL signing failed")
def verify(case,archive,receipt=None,sig=None,delivery=None,requested="v2",catalog=None):
    if receipt is None: receipt=(P/f"{case}.receipt.json").read_bytes()
    if sig is None: sig=(P/f"{case}.sig").read_bytes()
    if delivery is None: delivery="evidence-demo-"+case
    if catalog is None: catalog=load("expected-releases.json")
    with tempfile.TemporaryDirectory() as td:
        f=pathlib.Path(td)/"receipt"; s=pathlib.Path(td)/"sig"
        f.write_bytes(receipt); s.write_bytes(sig)
        if not ssl("pkeyutl","-verify","-rawin","-pubin","-inkey",P/"receiver-public.pem","-in",f,"-sigfile",s):
            return "INVALID_SIGNATURE"
    r=json.loads(receipt)
    if (r["context"],r["pack_id"],r["delivery_id"],r["requested_version"],r["receiver_key_id"],r["scope"],r["synthetic"]) != (CTX,"evidence-demo",delivery,requested,"test-receiver-1","receipt-only",True):
        return "WRONG_CONTEXT"
    if sha(archive)!=r["archive_sha256"]: return "ARCHIVE_DIGEST_MISMATCH"
    expected=catalog["releases"].get(r["received_version"])
    if not expected or expected["archive_sha256"]!=r["archive_sha256"]: return "UNRECOGNIZED_RELEASE"
    with zipfile.ZipFile(io.BytesIO(archive)) as z:
        if sorted(z.namelist())!=["manifest.json","report.txt"]: return "BAD_ARCHIVE_LAYOUT"
        manifest=z.read("manifest.json")
        if sha(manifest)!=r["manifest_sha256"] or sha(manifest)!=expected["manifest_sha256"]: return "MANIFEST_DIGEST_MISMATCH"
        if json.loads(manifest)!={"version":r["received_version"],"files":{"report.txt":sha(z.read("report.txt"))}}: return "MANIFEST_CONTENT_MISMATCH"
    return "REQUEST_FULFILLED" if r["received_version"]==requested else "OLDER_VERSION_REQUEST_OPEN"
def tests():
    v1=(P/"evidence-demo-v1.zip").read_bytes()
    v2=(P/"evidence-demo-v2.zip").read_bytes()
    changed=load("correct.receipt.json"); changed["received_version"]="v1"
    badcat=load("expected-releases.json"); badcat["releases"]["v2"]["manifest_sha256"]="0"*64
    cases=[
      ("Correct v2 archive and receipt",verify("correct",v2),"REQUEST_FULFILLED"),
      ("Authentic prior v1 archive and receipt",verify("older",v1),"OLDER_VERSION_REQUEST_OPEN"),
      ("Older archive presented with v2 receipt",verify("correct",v1),"ARCHIVE_DIGEST_MISMATCH"),
      ("Archive changed after receipt",verify("correct",v2+b"changed"),"ARCHIVE_DIGEST_MISMATCH"),
      ("Receipt altered after signing",verify("correct",v2,receipt=enc(changed)),"INVALID_SIGNATURE"),
      ("Signature swapped from other case",verify("correct",v2,sig=(P/"older.sig").read_bytes()),"INVALID_SIGNATURE"),
      ("Receipt used against another delivery",verify("correct",v2,delivery="another-delivery"),"WRONG_CONTEXT"),
      ("Manifest fingerprint disagrees with reference",verify("correct",v2,catalog=badcat),"MANIFEST_DIGEST_MISMATCH"),
    ]
    for label,actual,want in cases:
        if actual!=want: raise AssertionError((label,actual,want))
        print(f"PASS | {label} | {actual}")
    print(f"{len(cases)}/{len(cases)} checks passed.")
if __name__=="__main__":
    import sys
    if sys.argv[1:]==["--build"]: build()
    tests()


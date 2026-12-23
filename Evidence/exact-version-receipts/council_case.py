"""Read one free public preview, then verify two synthetic deliveries. No wallet."""
import hashlib
import json
import re
import tempfile
from pathlib import Path
from urllib.request import HTTPRedirectHandler, Request, build_opener
import verify as lab

URL = "https://councilof.ai/api/coverage-evidence?asset=tether&preview=1"
PIN = Path(__file__).with_name("council-preview.json")


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def live_public_reference():
    request = Request(URL, headers={"Accept": "application/json", "User-Agent": "DACS-Integration-Lab/1.0 (public preview verification)"})
    with build_opener(NoRedirect).open(request, timeout=12) as response:
        if response.status != 200 or response.headers.get_content_type() != "application/json":
            raise ValueError("Expected the free JSON preview")
        raw = response.read(65537)
    if len(raw) > 65536:
        raise ValueError("Preview exceeds expected size")
    body = json.loads(raw)
    pin = json.loads(PIN.read_bytes())
    ref = {"schema": body["schema"], "preview": body["preview"],
           "asset": {k: body["asset"][k] for k in ("symbol", "chain")},
           "as_of": body["as_of"],
           "canonical": {k: body["canonical"][k] for k in ("version", "sha256")}}
    if ref["preview"] is not True or ref["asset"]["symbol"] != "USDT":
        raise ValueError("Response is not the USDT preview")
    if not re.fullmatch(r"[0-9a-f]{64}", ref["canonical"]["sha256"]):
        raise ValueError("Invalid canonical digest")
    if ref != {k: pin[k] for k in ref}:
        raise ValueError("Public reference changed; inspect before repinning")
    print("PASS | live public preview matches pinned version and canonical digest")
    print("Reference version:", ref["canonical"]["version"])
    print("Reference canonical SHA-256:", ref["canonical"]["sha256"])
    print("Live response SHA-256:", hashlib.sha256(raw).hexdigest())
    return {"source": URL, "version": ref["canonical"]["version"], "sha256": ref["canonical"]["sha256"]}


def run():
    ref = live_public_reference()
    original_path, original_dump = lab.P, lab.dump
    with tempfile.TemporaryDirectory() as td:
        lab.P = Path(td)

        def write_fixture(name, obj):
            if name.endswith(".receipt.json"):
                obj = {**obj, "public_reference": ref}
            original_dump(name, obj)

        lab.dump = write_fixture
        try:
            lab.build()
            lab.tests()
            mapped = {"correct": ("v2", "v2", "REQUEST_FULFILLED"),
                      "older": ("v2", "v1", "OLDER_VERSION_REQUEST_OPEN")}
            for case, (requested, received, expected) in mapped.items():
                receipt = lab.load(f"{case}.receipt.json")
                archive = (lab.P / f"evidence-demo-{received}.zip").read_bytes()
                outcome = lab.verify(case, archive, requested=requested)
                if (receipt["public_reference"], receipt["received_version"], outcome) != (ref, received, expected):
                    raise ValueError(f"{case}: wrong signed reference or delivery decision")
                if receipt["archive_sha256"] == ref["sha256"]:
                    raise ValueError("Synthetic archive fingerprint must not be the canonical reference digest")
                print(f"PASS | {case} synthetic receipt binds live reference | {outcome}")
            print("11/11 checks passed (1 live reference, 8 receipt checks, 2 signed reference bindings).")
        finally:
            lab.P, lab.dump = original_path, original_dump


if __name__ == "__main__":
    run()

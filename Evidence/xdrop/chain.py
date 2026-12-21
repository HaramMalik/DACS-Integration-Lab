"""Recheck the captured Ethereum state with a historical RPC endpoint."""
import json
import subprocess
import sys
from pathlib import Path

url = sys.argv[1] if len(sys.argv) > 1 else "https://ethereum-rpc.publicnode.com"
data = json.loads(Path(__file__).with_name("evidence.json").read_text())


def rpc(method, *params):
    payload = dict(jsonrpc="2.0", id=1, method=method, params=params)
    result = json.loads(subprocess.check_output(
        ["curl", "-fsS", "--max-time", "30", "-H", "Content-Type: application/json",
         "-d", "@-", url], input=json.dumps(payload).encode()))
    return result["result"]


def require(ok):
    if not ok:
        raise ValueError("Ethereum result differs from capture")


require(int(rpc("eth_chainId"), 16) == 1)
chain = data["cases"][0]["chain"]
header = rpc("eth_getBlockByNumber", chain["block"], False)
require(header["hash"] == chain["hash"] and header["timestamp"] == chain["timestamp"])


def call(selector, argument):
    return rpc("eth_call", {"to": chain["contract"], "data": "0x" + selector +
                            argument.zfill(64)}, chain["block"])


require(call("6352211e", "3") == chain["ownerOf3"])
for case, order in zip(data["cases"], data["orders"], strict=True):
    wallet = order["body"]["requestedWallet"]
    require((int(call("70a08231", wallet[2:]), 16) > 0) == case["holds"])
print("Ethereum header, ownerOf(3) and both balance predicates matched")

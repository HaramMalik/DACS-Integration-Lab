"""Independent read-only historical XNFT check. Python 3.10+, Node 24.12+, curl."""
import json
import subprocess
import sys
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
BASE = "https://xdrop.cruxdecussata.com/api/campaigns/blindside-blind-a8f6ba"
COLLECTION = "0xa2d65c475c4378d6bd955fe21ef219f0199e6ba2"
MULTICALL = "0xca11bde05977b3631167028862be2a173976ca11"
HEIGHTS = {"registrationEndsAt": 26650817, "selectionPublishedAt": 26651502,
           "claimDeadline": 26665165}
RPC = sys.argv[1] if len(sys.argv) > 1 else "https://eth.drpc.org"


def require(ok, message):
    if not ok:
        raise ValueError(message)


def rpc(method, *params):
    payload = dict(jsonrpc="2.0", id=1, method=method, params=params)
    result = json.loads(subprocess.check_output(
        ["curl", "-fsS", "--max-time", "40", "-H", "Content-Type: application/json",
         "-d", "@-", RPC], input=json.dumps(payload).encode()))
    if "result" not in result: raise ValueError(str(result.get("error"))[:220])
    return result["result"]


def word(n):
    return format(n, "064x")


def owners(rows, block):
    for start in range(0, len(rows), 48):
        yield from chunk(rows[start:start+48], block)


def chunk(rows, block):
    # Multicall3.aggregate((address,bytes)[]) for ERC-721 ownerOf(uint256).
    calls = [COLLECTION[2:].zfill(64) + word(64) + word(36) +
             "6352211e" + word(int(row["tokenId"])) + "0"*56 for row in rows]
    offsets = "".join(word(32*len(rows)+160*i) for i in range(len(rows)))
    data = "0x252dba42" + word(32) + word(len(rows)) + offsets + "".join(calls)
    result = rpc("eth_call", {"to": MULTICALL, "data": data}, hex(block))
    require(result.startswith("0x"), "RPC encoding")
    raw = bytes.fromhex(result[2:])
    def get(i):
        return int.from_bytes(raw[i:i+32], "big")
    require(len(raw) == 96+96*len(rows) and get(0) == block and get(32) == 64
            and get(64) == len(rows), "aggregate header")
    for i in range(len(rows)):
        offset = get(96+32*i)
        start = 96+offset
        require(offset == 32*len(rows)+64*i and get(start) == 32 and
                0 < get(start+32) < 2**160, "invalid owner")
        yield "0x"+raw[start+44:start+64].hex()


def check(field, height, campaign, rows):
    time = int(datetime.fromisoformat(campaign[field].replace("Z", "+00:00")).timestamp())
    header = rpc("eth_getBlockByNumber", hex(height), False)
    after = rpc("eth_getBlockByNumber", hex(height+1), False)
    require(int(header["number"], 16) == height and int(after["number"], 16) == height+1
            and after["parentHash"] == header["hash"]
            and int(header["timestamp"], 16) <= time < int(after["timestamp"], 16), "boundary")
    matches = [r for r, owner in zip(rows, owners(rows, height), strict=True)
               if r["walletAddress"].lower() == owner]
    return dict(event=field, utc=campaign[field], block=height, blockHash=header["hash"],
                matched=len(matches), selectedMatched=sum(r["isWinner"] for r in matches))


if __name__ == "__main__":
    import tempfile
    def fetch(url):
        return subprocess.check_output(["curl", "-fsS", "--max-time", "30", url])
    campaign = json.loads(fetch(BASE))
    proof = fetch(BASE + "/draw-proof")
    with tempfile.NamedTemporaryFile() as f:
        f.write(proof)
        f.flush()
        subprocess.run(["node", str(HERE/"replay.mjs"), f.name], check=True, stdout=sys.stderr)
    p = json.loads(proof)
    require(campaign["id"] == p["campaignId"] and campaign["participantHash"] == p["participantHash"]
            and campaign["drawCommitment"] == p["commitment"] and campaign["selectedCount"] == 30
            and campaign["committedCount"] == 123, "campaign mismatch")
    require(int(rpc("eth_chainId"), 16) == 1, "chain")
    observations = [check(k, h, campaign, p["participants"]) for k, h in HEIGHTS.items()]
    print(json.dumps(observations, indent=2))

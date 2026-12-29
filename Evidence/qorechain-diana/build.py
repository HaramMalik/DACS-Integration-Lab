"""Offline native Cosmos TxBody sample. No accounts, keys or network access."""
from pathlib import Path
import json,hashlib
def demo_address():
    # Bech32 test address, twenty zero bytes. Never use this for transfers.
    data=[0]*32
    v=1
    for d in [ord(c)>>5 for c in 'qor']+[0]+[ord(c)&31 for c in 'qor']+data+[0]*6:
        top=v>>25
        v=((v&0x1ffffff)<<5)^d
        for i,g in enumerate([0x3b6a57b2,0x26508e6d,0x1ea119fa,0x3d4233dd,0x2a1462b3]):
            if (top>>i)&1: v^=g
    return 'qor1'+''.join('qpzry9x8gf2tvdw0s3jn54khce6mua7l'[d] for d in data+[((v^1)>>(5*i))&31 for i in range(5,-1,-1)])
def varint(n):
    return bytes([n]) if n<128 else bytes([128+(n&127)])+varint(n>>7)
def field(i,b):
    if isinstance(b,str): b=b.encode()
    return varint(i*8+2)+varint(len(b))+b
row=json.loads(Path('fixtures/lifecycle.json').read_text())['artifacts'][4]
raw=json.dumps(row['artifact'],sort_keys=True,separators=(',',':'),ensure_ascii=False).encode()
digest=hashlib.sha256(raw).hexdigest()
if row['contentHash']!='sha256:'+digest: raise ValueError('fixture mismatch')
memo='dacs-lab:v1:sha256:'+digest
addr=demo_address()
coin=field(1,'uqor')+field(2,'1')
send=field(1,addr)+field(2,addr)+field(3,coin)
msg=field(1,'/cosmos.bank.v1beta1.MsgSend')+field(2,send)
body=field(1,msg)+field(2,memo)
Path('unsigned.hex').write_text(body.hex()+'\n')
print(addr,len(body),len(raw),memo)

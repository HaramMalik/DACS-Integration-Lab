import hmac,json
key=b'synthetic-only'
def fixture(i):
 d=dict(sessionId='session_'+i,paymentTxHash='0x'+i*64,amount='25.00',currency='USDC',metadata=dict(orderId='order_'+i))
 raw=json.dumps({'event':'checkout.session.paid','data':d},separators=(',',':')).encode()
 return raw,hmac.digest(key,raw,'sha256')
a,b=fixture('1'),fixture('2')
def check(pair,order,seen):
 raw,sig=pair
 if not hmac.compare_digest(hmac.digest(key,raw,'sha256'),sig):return 'invalid signature'
 d=json.loads(raw)['data']
 if d['sessionId']!='session_'+order or d['metadata']['orderId']!='order_'+order:return 'mismatch'
 if d['paymentTxHash'] in seen:return 'duplicate'
 seen.add(d['paymentTxHash'])
 return 'match'
seen=set()
for pair,o,exp in [(a,'1','match'),(b,'1','mismatch'),(b,'2','match'),(a,'1','duplicate'),((a[0].replace(b'25.00',b'29.00'),a[1]),'1','invalid signature')]:
 result=check(pair,o,seen)
 assert result==exp
 print(result)

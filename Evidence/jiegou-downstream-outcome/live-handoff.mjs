import assert from 'node:assert/strict'
import {createHash,createPublicKey,generateKeyPairSync,randomUUID,sign,verify} from 'node:crypto'
import {createServer} from 'node:http'
import {fork} from 'node:child_process'
import {once} from 'node:events'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const canonical=x=>Array.isArray(x)?'['+x.map(canonical).join(',')+']':
  (x&&typeof x==='object')?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}':JSON.stringify(x)
const sha=x=>createHash('sha256').update(x).digest('hex')
const label='dacs-lab.handoff.v1'
const bytes=(kind,value)=>Buffer.from(label+'\n'+kind+'\n'+canonical(value))
const seal=(kind,body,privateKey)=>({body,signature:sign(null,bytes(kind,body),privateKey).toString('base64')})
const checksig=(kind,r,key)=>verify(null,bytes(kind,r.body),key,Buffer.from(r.signature,'base64'))
const destination='demo-receiver'
const scope='synthetic-file-real-http'
const decide=(authorization,receipt,approvalKey,trustedReceiver)=>{
      if(!checksig('approval',authorization,approvalKey))return 'invalid-approval'
      if(!receipt)return 'outcome-unknown'
      if(!checksig('observed-by-receiver',receipt,trustedReceiver))return 'untrusted-confirmation'
      const a=authorization.body,r=receipt.body
      if(a.scope!==scope||r.scope!==scope||a.id!==r.id||a.destination!==r.destination)return 'wrong-delivery'
      if(!(Date.parse(r.receivedAt)>=Date.parse(a.approvedAt)))return 'invalid-order'
      return a.digest===r.digest&&a.bytes===r.bytes?'delivery-verified':'file-mismatch'
    }

if (process.argv[2]==='--verify') {
  const evidence=JSON.parse(readFileSync(process.argv[3],'utf-8'))
  const demoApprovalKey=createPublicKey({key:evidence.keys.approver,format:'jwk'})
  const demoReceiverKey=createPublicKey({key:evidence.keys.receiver,format:'jwk'})
  assert.equal(sha(Buffer.from(evidence.artifacts.approved,'base64')),evidence.approvedDigest)
  assert.equal(sha(Buffer.from(evidence.artifacts.alternate,'base64')),evidence.alternateDigest)
  for (const {name,approval,ack,result} of evidence.records) {
    assert.equal(decide(approval,ack,demoApprovalKey,demoReceiverKey),result)
    console.log(name+': '+result)
  }
} else if (process.argv[2]==='--receiver') {
  const key=generateKeyPairSync('ed25519')
  const server=createServer(async (req,res)=>{
    try {
      if(req.method!=='POST'||req.url!=='/deliveries'){res.writeHead(404).end();return}
      const id=req.headers['x-delivery-id']
      if(typeof id!=='string'||!(/^[a-f0-9-]{36}$/).test(id)){res.writeHead(400).end();return}
      let count=0;const chunks=[]
      for await(const chunk of req){count+=chunk.length;if(count>65536){res.writeHead(413).end();return}chunks.push(chunk)}
      const file=Buffer.concat(chunks)
      const body={scope,destination,id,digest:sha(file),bytes:file.length,receivedAt:new Date().toISOString(),receiptId:randomUUID()}
      res.writeHead(200,{'content-type':'application/json'}).end(JSON.stringify(seal('observed-by-receiver',body,key.privateKey)))
    } catch {if(!res.headersSent)res.writeHead(500);res.end()}
  })
  server.listen(0,'127.0.0.1',()=>process.send({port:server.address().port,key:key.publicKey.export({format:'jwk'}),pid:process.pid}))
  process.on('disconnect',()=>server.close())
} else {
  const approvedFile=Buffer.from('DACS independent handoff demo\nDocument version: 2\n')
  const alternate=Buffer.from('DACS independent handoff demo\nDocument version: 1\n')
  const approver=generateKeyPairSync('ed25519')
  const ephemeralUntrusted=generateKeyPairSync('ed25519')
  const receiver=fork(fileURLToPath(import.meta.url),['--receiver'],{stdio:['ignore','ignore','inherit','ipc']})
  try {
    const [ready]=await Promise.race([once(receiver,'message'),once(receiver,'exit').then(([exit])=>{throw Error('Receiver exited: '+exit)})])
    assert.notEqual(ready.pid,process.pid)
    // Receiver trust is bootstrapped over the launcher control channel, never from the HTTP receipt.
    const trustedReceiver=createPublicKey({key:ready.key,format:'jwk'})
    const approve=()=>seal('approval',{scope,destination,id:randomUUID(),digest:sha(approvedFile),bytes:approvedFile.length,approvedAt:new Date().toISOString()},approver.privateKey)
    const send=async (approval,file)=>{
      const res=await fetch('http://127.0.0.1:'+ready.port+'/deliveries',{method:'POST',headers:{'x-delivery-id':approval.body.id,'content-type':'application/octet-stream'},body:file,signal:AbortSignal.timeout(5000)})
      assert.equal(res.status,200)
      return res.json()
    }
    const first=approve(), firstAck=await send(first,approvedFile)
    const wrong=approve(), wrongAck=await send(wrong,alternate)
    const missing=approve();await send(missing,approvedFile)
    const cases=[
      ['correct-file',first,firstAck,'delivery-verified'],
      ['different-file',wrong,wrongAck,'file-mismatch'],
      ['confirmation-withheld-from-verifier',missing,null,'outcome-unknown'],
      ['confirmation-from-other-delivery',first,wrongAck,'wrong-delivery'],
      ['untrusted-receiver-key',first,seal('observed-by-receiver',firstAck.body,ephemeralUntrusted.privateKey),'untrusted-confirmation'],
      ['edited-confirmation',first,{...firstAck,body:{...firstAck.body,bytes:0}},'untrusted-confirmation']
    ]
    const outcomes=cases.map(([name,approval,ack,expected])=>{const result=decide(approval,ack,approver.publicKey,trustedReceiver);assert.equal(result,expected);return {name,approval,ack,result}})
    console.log(JSON.stringify({ranAt:new Date().toISOString(),transport:'HTTP loopback between separate Node processes',scope,senderPid:process.pid,receiverPid:ready.pid,approvedDigest:sha(approvedFile),alternateDigest:sha(alternate),confirmedReceiptId:firstAck.body.receiptId,confirmedAt:firstAck.body.receivedAt,keys:{approver:approver.publicKey.export({format:'jwk'}),receiver:ready.key},artifacts:{approved:approvedFile.toString('base64'),alternate:alternate.toString('base64')},records:outcomes},null,2))
  } finally {receiver.disconnect()}
}

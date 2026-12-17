import {createPublicKey,verify,hash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'))
const cj=x=>Array.isArray(x)?'['+x.map(cj).join(',')+']':x!==null&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+cj(x[k])).join(',')+'}':JSON.stringify(x)
const sha=x=>'0x'+hash('sha256',x)
const jwks=read('./jwks.json'), binding=read('./key-binding.json')
const ecKey=j=>createPublicKey({key:j,format:'jwk'})
const pqKey=j=>createPublicKey({format:'der',type:'spki',key:Buffer.concat([Buffer.from('308207b2300b0609608648016503040312038207a100','hex'),Buffer.from(j.pub,'base64url')])})
const ec=(k,m,s,enc='base64')=>verify('sha256',Buffer.from(m),{key:ecKey(k),dsaEncoding:'ieee-p1363'},Buffer.from(s,enc))
const pq=(k,m,s,enc='base64')=>verify(null,Buffer.from(m),pqKey(k),Buffer.from(s,enc))
const kid='insumer-attest-v2', pqKid='insumer-attest-pq1'
const pick=id=>jwks.keys.find(k=>k.kid===id)
const eq=(a,b)=>cj(a)===cj(b)
function safe(f){try{return !!f()}catch{return false}}
function bindingChecks(b,tx,block,receipt){
 const {anchor:a,...doc}=b, s=b.statement
 const address=sha(cj(s))
 return {
  schema:s.schema==='insumer.pq_key_binding.v1',
  contentAddress:b.contentAddress===address,
  pqSelfSignature:safe(()=>pq(s.pq.jwk,'insumer.pq_key_binding.v1\n'+address,b.pqSelfSig)),
  classicalSignature:safe(()=>ec(s.classical.jwk,'insumer.pq_key_binding.v1.classical\n'+address,b.classicalSig)),
  jwksCorrespondence:safe(()=>s.classical.kids.includes(kid)&&s.pq.kids.includes(pqKid)&&s.classical.kids.every(id=>Object.entries(s.classical.jwk).every(([k,v])=>pick(id)?.[k]===v))&&s.pq.kids.every(id=>Object.entries(s.pq.jwk).every(([k,v])=>pick(id)?.[k]===v))),
  anchorDigest:a.digest===sha(cj(doc)),
  baseTransaction:safe(()=>a.chainId===8453&&Number(tx.chainId)===8453&&tx.hash===a.txHash&&tx.input===a.digest&&Number(tx.blockNumber)===a.blockNumber&&tx.blockHash===a.blockHash&&tx.from.toLowerCase()===a.from.toLowerCase()),
  baseBlock:safe(()=>block.hash===a.blockHash&&Number(block.number)===a.blockNumber&&Number(block.timestamp)*1000===Date.parse(a.blockTimestamp)&&block.transactions.includes(a.txHash)),
  baseReceipt:safe(()=>receipt.transactionHash===a.txHash&&receipt.blockHash===a.blockHash&&Number(receipt.blockNumber)===a.blockNumber&&Number(receipt.status)===1)
 }
}
const tx=read('./base-tx.json').result, block=read('./base-block.json'), rc=read('./base-receipt.json').result
const bind=bindingChecks(binding,tx,block,rc)
assert.ok(Object.values(bind).every(Boolean))
console.log('Key binding',JSON.stringify(bind))
const pre=a=>'insumer.attestation.v2\n'+cj({v:2,id:a.id,pass:a.pass,results:a.results,attestedAt:a.attestedAt})
const condition={type:'token_balance',chainId:1,contractAddress:'native',operator:'gte',threshold:'1'}
function inspect(d,ref,now,mode='live'){
 const a=d.attestation, start=Date.parse(a.attestedAt), end=Date.parse(a.expiresAt), msg=pre(a), r=a.results[0]
 const checks={
  signature:d.kid===kid?(safe(()=>ec(pick(kid),msg,d.sig))?'verified':'refuted'):'unverifiable',
  conditionHashes:safe(()=>a.results.length===1&&a.results.every(x=>sha(cj(x.evaluatedCondition))===x.conditionHash))?'pass':'refuted',
  counts:safe(()=>a.passCount===a.results.filter(x=>x.met===true).length&&a.failCount===a.results.filter(x=>x.met===false).length)?'pass':'refuted',
  freshness:!Number.isFinite(Date.parse(r?.blockTimestamp))?'unverifiable':mode==='historical'?'no-max-age':now-Date.parse(r.blockTimestamp)>=0&&now-Date.parse(r.blockTimestamp)<=120000?'pass':'stale-or-future',
  expiry:Number.isFinite(start)&&Number.isFinite(end)&&end>start&&end<=start+1800000&&now>=start&&now<end?'pass':'refuted',
  postQuantum:!Object.hasOwn(d,'pqSig')?'absent':d.kid!==kid||d.pqKid!==pqKid?'unverifiable':safe(()=>pq(pick(pqKid),'insumer.attestation.pq1\n'+msg,d.pqSig))?'verified':'refuted'
 }
 const assoc=ref.issuer==='https://api.insumermodel.com'&&ref.id===a.id&&ref.kid===d.kid&&ref.digest===sha(msg)&&Number.isSafeInteger(ref.until)&&ref.until<=end&&now<ref.until&&eq(r?.evaluatedCondition,condition)&&a.pass===r.met&&typeof a.pass==='boolean'
 const valid=checks.signature==='verified'&&checks.conditionHashes==='pass'&&checks.counts==='pass'&&['pass','no-max-age'].includes(checks.freshness)&&checks.expiry==='pass'&&(checks.postQuantum==='verified'||(mode==='historical'&&checks.postQuantum==='absent'))
 return {checks,association:assoc,decision:!valid||!assoc?'reject-evidence':a.pass?'accept-condition':'refuse-condition'}
}
function jwtCheck(d,requestedWallet,now){
 const parse=t=>{const [h,p,s,...rest]=t.split('.');assert.equal(rest.length,0);return {h:JSON.parse(Buffer.from(h,'base64url')),p:JSON.parse(Buffer.from(p,'base64url')),msg:h+'.'+p,s}}
 return safe(()=>{
  const j=parse(d.jwt), q=parse(d.pqJwt), a=d.attestation
  return j.h.alg==='ES256'&&j.h.kid===kid&&q.h.alg==='ML-DSA-65'&&q.h.kid===pqKid&&ec(pick(kid),j.msg,j.s,'base64url')&&pq(pick(pqKid),q.msg,q.s,'base64url')&&eq(j.p,q.p)&&j.p.iss==='https://api.insumermodel.com'&&j.p.sub.toLowerCase()===requestedWallet.toLowerCase()&&j.p.jti===a.id&&j.p.pass===a.pass&&eq(j.p.results,a.results)&&eq(j.p.conditionHash,a.results.map(r=>r.conditionHash))&&j.p.exp===Math.floor(Date.parse(a.expiresAt)/1000)&&j.p.iat===Math.floor(Date.parse(a.attestedAt)/1000)&&Math.floor(now/1000)>=j.p.iat&&Math.floor(now/1000)<j.p.exp
 })
}
const real=process.argv.includes('--live-now')?Date.now():null
if(real)console.log('Verifier clock',new Date(real).toISOString())
const local=process.argv.includes('--local-jwt')
const orderPub=createPublicKey({key:read('./demo-order-key.json'),format:'jwk'})
const orderOK=(order,expected)=>safe(()=>order.body.schema==='dacs-lab.application-order-reference.v1'&&order.body.orderId===expected&&verify(null,Buffer.from('dacs-lab.application-order-reference.v1\n'+cj(order.body)),orderPub,Buffer.from(order.signature,'base64')))
const cases=['accept','refuse']
const records=cases.map(c=>{
 const d=read('./'+c+'.json').data, a=d.attestation
 const order=read('./'+c+'-order.json'), ref=order.body
 assert.ok(orderOK(order,'demo-'+c+'-20261217')); assert.equal(ref.conditionHash,a.results[0].conditionHash); assert.equal(ref.requestedWallet,read('./'+c+'-request.json').wallet)
 const at=ref.evaluatedAt
 const expected=c==='accept'?'accept-condition':'refuse-condition'
 const run=inspect(d,ref,real??at);const current=real===null||real>=Date.parse(a.attestedAt)&&real<ref.until&&real-Date.parse(a.results[0].blockTimestamp)>=0&&real-Date.parse(a.results[0].blockTimestamp)<=120000;assert.equal(run.decision,current?expected:'reject-evidence')
 assert.equal(inspect(d,ref,at,'historical').decision,expected)
 console.log(c,JSON.stringify({id:a.id,mode:real?'live-clock':'recorded-time-replay',orderSignature:'verified',...run}))
 if(local){
  const whole=read('../'+c+'-full.json').data
  assert.equal(jwtCheck(whole,read('./'+c+'-request.json').wallet,at),true)
  assert.equal(jwtCheck(whole,'0x0000000000000000000000000000000000000000',at),false)
  console.log(c,'JWT and PQ JWT verified, wrong subject rejected')
 }
 return {d,ref,at}
})
const {d,ref,at}=records[0]
const clone=structuredClone
let count=0
function negative(name,change,expected='reject-evidence'){
 const a=clone(d), r=clone(ref);change(a,r)
 assert.equal(inspect(a,r,at).decision,expected,name);count++;console.log(name,expected)
}
negative('modified signed result',x=>x.attestation.results[0].met=false)
negative('modified condition threshold',x=>x.attestation.results[0].evaluatedCondition.threshold='2')
negative('wrong classical signature',x=>x.sig='AA==')
negative('wrong PQ signature',x=>x.pqSig='AA==')
negative('missing PQ live',x=>delete x.pqSig)
negative('wrong PQ kid',x=>x.pqKid='unknown')
negative('wrong reference digest',(_,r)=>r.digest='0x00')
negative('wrong reference ID',(_,r)=>r.id='other')
negative('wrong reference issuer',(_,r)=>r.issuer='other')
negative('wrong counts',x=>x.attestation.passCount=0)
negative('extended expiry',x=>x.attestation.expiresAt=new Date(x.attestation.expiresAt?Date.parse(x.attestation.expiresAt)+1:0).toISOString())
negative('wrong deadline',(_,r)=>r.until=at-1)
assert.equal(inspect(d,ref,at+121000).decision,'reject-evidence');count++;console.log('stale live evidence reject-evidence')
const order=read('./accept-order.json');order.body.orderId='another-order';assert.equal(orderOK(order,'another-order'),false);count++;console.log('modified signed order rejected')
assert.equal(orderOK(read('./refuse-order.json'),'demo-accept-20261217'),false);count++;console.log('cross-order substitution rejected')
const altered=clone(binding);altered.statement.issued_at='2020-01-01T00:00:00Z'
assert.equal(bindingChecks(altered,tx,block,rc).contentAddress,false);count++;console.log('key statement edit detected')
const badTx=clone(tx);badTx.input='0x00'
assert.equal(bindingChecks(binding,badTx,block,rc).baseTransaction,false);count++;console.log('anchor calldata edit detected')
console.log('Negative cases passed',count)

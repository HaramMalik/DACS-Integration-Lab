// Opt-in, read-only MCP requests. Never persist or print response tokens.
import {createPublicKey,verify,hash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'))
const cj=x=>Array.isArray(x)?'['+x.map(cj).join(',')+']':x!==null&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+cj(x[k])).join(',')+'}':JSON.stringify(x)
const sha=x=>'0x'+hash('sha256',x)
const jwks=read('./evidence.json')
const ecKey=j=>createPublicKey({key:j,format:'jwk'})
const pqKey=j=>createPublicKey({format:'der',type:'spki',key:Buffer.concat([Buffer.from('308207b2300b0609608648016503040312038207a100','hex'),Buffer.from(j.pub,'base64url')])})
const ec=(k,m,s,enc='base64')=>verify('sha256',Buffer.from(m),{key:ecKey(k),dsaEncoding:'ieee-p1363'},Buffer.from(s,enc))
const pq=(k,m,s,enc='base64')=>verify(null,Buffer.from(m),pqKey(k),Buffer.from(s,enc))
const kid='insumer-attest-v2', pqKid='insumer-attest-pq1'
const pick=id=>jwks.keys.find(k=>k.kid===id)
const eq=(a,b)=>cj(a)===cj(b)
function safe(f){try{return !!f()}catch{return false}}
const pre=a=>'insumer.attestation.v2\n'+cj({v:2,id:a.id,pass:a.pass,results:a.results,attestedAt:a.attestedAt})
function jwtCheck(d,requestedWallet,now){
 const parse=t=>{const [h,p,s,...rest]=t.split('.');assert.equal(rest.length,0);return {h:JSON.parse(Buffer.from(h,'base64url')),p:JSON.parse(Buffer.from(p,'base64url')),msg:h+'.'+p,s}}
 return safe(()=>{
  const j=parse(d.jwt), q=parse(d.pqJwt), a=d.attestation
  return j.h.alg==='ES256'&&j.h.kid===kid&&q.h.alg==='ML-DSA-65'&&q.h.kid===pqKid&&ec(pick(kid),j.msg,j.s,'base64url')&&pq(pick(pqKid),q.msg,q.s,'base64url')&&eq(j.p,q.p)&&j.p.iss==='https://api.insumermodel.com'&&j.p.sub.toLowerCase()===requestedWallet.toLowerCase()&&j.p.jti===a.id&&j.p.pass===a.pass&&eq(j.p.results,a.results)&&eq(j.p.conditionHash,a.results.map(r=>r.conditionHash))&&j.p.exp===Math.floor(Date.parse(a.expiresAt)/1000)&&j.p.iat===Math.floor(Date.parse(a.attestedAt)/1000)&&Math.floor(now/1000)>=j.p.iat&&Math.floor(now/1000)<j.p.exp
 })
}

import {execFileSync} from 'node:child_process'
const call=req=>JSON.parse(execFileSync('curl',['-fsS','--max-time','45','-H','Content-Type: application/json','-H','Accept: application/json, text/event-stream','-d','@-','https://api.insumermodel.com/mcp'],{input:JSON.stringify(req)}))
import {generateKeyPairSync,sign} from 'node:crypto'
import {setTimeout as wait} from 'node:timers/promises'
assert.equal(sha(cj(jwks.keys)),'0x638d921bb73a0cdcb07268bb1120fd05725d72f02528e92b6d0fd1eabcc745c5')
const wallet='0x61c2261f3735f904adb090a40c37512102e7204b'
const contractAddress='0xa2d65c475c4378d6bd955fe21ef219f0199e6ba2'
const collection={type:'nft_ownership',chainId:1,contractAddress}
const policy={...collection,operator:'gt',threshold:0}
const context={schema:'dacs-lab.dual-observation.v1',scope:'read-only',sourceCampaign:1,
 participantHash:'af1ac58fb59b878620ffda6fcaa3ce84f7269bdb00774857eaf8f1690443059f',
 wallet,collection,tokenId:'3',rule:'require-current-holder-at-both-events'}
function rpc(method,params){
 const input=JSON.stringify({jsonrpc:'2.0',id:1,method,params})
 const response=JSON.parse(execFileSync('curl',['-fsS','--max-time','25','-H','Content-Type: application/json','-d','@-','https://eth.drpc.org'],{input}))
 assert(response.result!=null,'Ethereum read failed')
 return response.result
}
function ownerAt(block){
 assert.equal(Number(rpc('eth_chainId',[])),1)
 const header=rpc('eth_getBlockByNumber',[block,false])
 assert.equal(header.number,block)
 const data='0x6352211e'+BigInt(context.tokenId).toString(16).padStart(64,'0')
 const value=rpc('eth_call',[{to:contractAddress,data},block])
 assert(/^0x0{24}[a-f0-9]{40}$/.test(value))
 assert.equal(rpc('eth_getBlockByNumber',[block,false]).hash,header.hash,'block changed')
 return {block,hash:header.hash,time:Number(header.timestamp)*1000,owner:'0x'+value.slice(-40)}
}
function validTime(a,t){
 const start=Date.parse(a.attestedAt),end=Date.parse(a.expiresAt)
 return Number.isSafeInteger(t)&&start<=t&&t<end&&end-start===1800000
}
function check(e,stage){
 const {attestation:a,chain,started,accepted}=e
 assert.equal(e.stage,stage)
 assert.equal(e.kid,kid)
 assert.equal(e.pqKid,pqKid)
 assert(ec(pick(kid),pre(a),e.sig))
 assert(pq(pick(pqKid),'insumer.attestation.pq1\n'+pre(a),e.pqSig))
 assert.equal(a.results.length,1)
 const r=a.results[0]
 assert.equal(r.chainId,1)
 assert.deepEqual(r.evaluatedCondition,policy)
 assert.equal(r.conditionHash,sha(cj(policy)))
 assert(a.pass===true&&r.met===true&&a.passCount===1&&a.failCount===0)
 assert(Number.isSafeInteger(started)&&started<=Date.parse(a.attestedAt))
 assert(validTime(a,accepted),'expired or invalid lifetime')
 assert.equal(chain.block,r.blockNumber)
 assert.equal(chain.time,Date.parse(r.blockTimestamp))
 assert(/^0x[0-9a-f]{64}$/.test(chain.hash))
 assert(chain.time<=Date.parse(a.attestedAt)&&accepted-chain.time<=120000)
 assert.equal(chain.owner,wallet,'different token owner')
}
function lifecycle(body){
 assert.deepEqual(body.context,context)
 const {registration,claim}=body
 check(registration,'registration')
 check(claim,'claim')
 assert.equal(claim.previous,sha(cj(registration)))
 assert.notEqual(claim.attestation.id,registration.attestation.id)
 assert(claim.started>=registration.accepted)
 assert(BigInt(claim.chain.block)>BigInt(registration.chain.block))
}
function capture(stage,previous=null){
 const started=Date.now()
 const {result}=call({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'insumer_attest',
  arguments:{wallet,conditions:[{...collection,threshold:'1'}],format:'jwt'}}})
 assert(result&&!result.isError,'MCP failed')
 const d=(result.structuredContent||JSON.parse(result.content[0].text)).data
 assert(jwtCheck(d,wallet,Date.now()),'invalid subject or time')
 const {attestation,sig,kid,pqSig,pqKid}=d
 const chain=ownerAt(attestation.results[0].blockNumber)
 const accepted=Date.now()
 assert(jwtCheck(d,wallet,accepted))
 const e={stage,previous,started,accepted,chain,attestation,sig,kid,pqSig,pqKid}
 check(e,stage)
 console.error(stage,attestation.id,chain.block,'verified')
 return e
}
const message=body=>Buffer.from(context.schema+'\n'+cj(body))
if(process.argv[2]==='--capture'){
 const registration=capture('registration')
 await wait(15000)
 const claim=capture('claim',sha(cj(registration)))
 const body={context,registration,claim}
 lifecycle(body)
 const {privateKey,publicKey}=generateKeyPairSync('ed25519')
 const signature=sign(null,message(body),privateKey).toString('base64')
 console.log(JSON.stringify({body,signature,key:publicKey.export({format:'jwk'})},null,2))
}

function replay(record){
 const {key,signature,body}=record
 lifecycle(body)
 assert(verify(null,message(body),ecKey(key),Buffer.from(signature,'base64')))
}
if(!process.argv[2]||process.argv[2]==='--chain'){
 const record=read('./dual.json')
 assert.equal(record.key.x,"As2TCpvI4qs8COEnTVqKeebomqGFQm8X-SHuqthFz0E")
 replay(record)
 const {registration,claim}=record.body
 assert(validTime(claim.attestation,Date.parse(claim.attestation.expiresAt)-1))
 assert(!validTime(claim.attestation,Date.parse(claim.attestation.expiresAt)))
 // Check policy independently of the outer lab signature.
 const tests={
  wrongToken:b=>b.context.tokenId='4',
  wrongWallet:b=>b.context.wallet='0x0',
  ownerChanged:b=>b.claim.chain.owner='0x'+'0'.repeat(40),
  wrongBlock:b=>b.claim.chain.block='0x1',
  brokenLink:b=>b.claim.previous=null,
  changedVerdict:b=>b.claim.attestation.pass=false,
  expired:b=>b.claim.accepted=Date.parse(b.claim.attestation.expiresAt),
  extendedExpiry:b=>b.claim.attestation.expiresAt='2099-01-01T00:00:00Z',
  future:b=>b.registration.accepted=0,
  reusedRegistration:b=>b.claim={...b.registration,stage:'claim',previous:sha(cj(b.registration))},
  missingClaim:b=>delete b.claim,
  wrongStage:b=>b.claim.stage='registration'
 }
 for(const [name,mutate] of Object.entries(tests)){
  const b=structuredClone(record.body)
  mutate(b)
  assert.throws(()=>lifecycle(b),name)
 }
 assert.throws(()=>replay({...record,signature:''}))
 console.log('Two signed events replayed. 13 rejection tests passed. No payout authorization.')
 if(process.argv[2]==='--chain'){
  for(const e of [registration,claim])assert.deepEqual(ownerAt(e.chain.block),e.chain)
  console.log('Both historical ownerOf calls matched')
 }
}

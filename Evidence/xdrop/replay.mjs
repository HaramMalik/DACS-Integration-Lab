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
const pre=a=>'insumer.attestation.v2\n'+cj({v:2,id:a.id,pass:a.pass,results:a.results,attestedAt:a.attestedAt})
const {cases,labKey,orders}=jwks
const contract='0xa2d65c475c4378d6bd955fe21ef219f0199e6ba2'
const snapshot='af1ac58fb59b878620ffda6fcaa3ce84f7269bdb00774857eaf8f1690443059f'
const wallets=['0x61c2261f3735f904adb090a40c37512102e7204b','0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2']
const policy={type:'nft_ownership',chainId:1,contractAddress:contract,operator:'gt',threshold:0}
const schema='dacs-lab.application-order-reference.v1'
assert.equal(sha(cj(jwks.keys)),'0x638d921bb73a0cdcb07268bb1120fd05725d72f02528e92b6d0fd1eabcc745c5')
assert.equal(labKey.x,'usk8IyhZKai0vuJRKcKJx1v_EL1uAHHDROavsHO8P4k')
assert.equal(cases.length,2)
function issuer(c){
 const a=c.attestation,r=a.results[0]
 assert.equal(c.kid,kid)
 assert.equal(c.pqKid,pqKid)
 assert(ec(pick(kid),pre(a),c.sig))
 assert(pq(pick(pqKid),'insumer.attestation.pq1\n'+pre(a),c.pqSig))
 assert.equal(a.results.length,1)
 assert(eq(r.evaluatedCondition,policy))
 assert.equal(r.conditionHash,sha(cj(policy)))
 assert.equal(a.pass,r.met)
 assert.equal(a.passCount,Number(a.pass))
 assert.equal(a.failCount,Number(!a.pass))
}
function at(c,t){
 const a=c.attestation, issued=Date.parse(a.attestedAt)
 assert(issued<=t && t<Date.parse(a.expiresAt))
 const age=t-Date.parse(a.results[0].blockTimestamp)
 assert(age>=0 && age<=120000)
}
function check(c,o,i){
 issuer(c)
 at(c,c.received)
 const a=c.attestation,r=a.results[0],h=c.chain
 assert.equal(h.contract,contract)
 assert.equal(h.block,r.blockNumber)
 assert.equal(Number(h.timestamp)*1000,Date.parse(r.blockTimestamp))
 assert.equal('0x'+h.ownerOf3.slice(-40),wallets[0])
 assert.equal(c.holds,i===0)
 assert.equal(a.pass,c.holds)
 assert.deepEqual(o.body,{schema,orderId:'xdrop-readonly-20261221-'+i,action:'observe-only',campaignId:1,participantHash:snapshot,requestedWallet:wallets[i],conditionHash:r.conditionHash,attestationId:a.id,caseHash:sha(cj(c))})
 assert(verify(null,Buffer.from(schema+'\n'+cj(o.body)),ecKey(labKey),Buffer.from(o.signature,'base64')))
}
cases.forEach((c,i)=>{
 check(c,orders[i],i)
 console.log(c.attestation.id,c.attestation.pass,'verified at capture',new Date(c.received).toISOString())
 assert.throws(()=>check(c,orders[1-i],i))
 assert.throws(()=>at(c,Date.parse(c.attestation.expiresAt)))
 const altered=structuredClone(c)
 altered.attestation.pass=!altered.attestation.pass
 assert.throws(()=>issuer(altered))
})
assert.deepEqual(cases[0].chain,cases[1].chain)
console.log('Six rejection checks passed. Historical evidence only.')
function draw(p){
 const digest=s=>hash('sha256',s)
 assert.equal(p.campaignId,1)
 assert.equal(p.commitment,'ce4e821fd4190f56e2389447a6fb6087ed5090c316140db385ddd488d18eaf3c')
 assert.equal(digest(p.seed),p.commitment)
 assert.equal(p.participantHash,snapshot)
 assert.equal(p.selectedCount,30)
 const rows=p.participants.map(r=>{
  assert.equal(r.tokenContractAddress.toLowerCase(),contract)
  assert(/^(0|[1-9]\d*)$/.test(r.tokenId)&&Number.isSafeInteger(+r.tokenId))
  return {...r,w:r.walletAddress.toLowerCase()}
 }).sort((a,b)=>a.tokenId-b.tokenId)
 assert.equal(rows.length,123)
 assert.equal(new Set(rows.map(r=>r.tokenId)).size,123)
 assert.equal(rows.find(r=>r.tokenId==='3').w,wallets[0])
 assert.equal(digest(rows.map(r=>[contract,r.tokenId,r.w,r.tier].join(':')).join('\n')),snapshot)
 for(const r of rows)assert.equal(digest([p.seed,p.campaignId,snapshot,contract,r.tokenId,r.w].join(':')),r.digest)
 rows.sort((a,b)=>a.digest<b.digest?-1:a.digest>b.digest?1:a.tokenId-b.tokenId)
 rows.forEach((r,i)=>assert.equal(r.isWinner,i<p.selectedCount))
 const winners=new Set(rows.filter(r=>r.isWinner).map(r=>r.w))
 const mixed=new Set(rows.filter(r=>!r.isWinner&&winners.has(r.w)).map(r=>r.w))
 return {tokens:rows.length,wallets:new Set(rows.map(r=>r.w)).size,selected:p.selectedCount,selectedWallets:winners.size,mixed:mixed.size}
}
if(process.argv[2]){
 const p=JSON.parse(readFileSync(process.argv[2],'utf8'))
 console.log(draw(p))
 const bad=structuredClone(p)
 bad.participants[0].isWinner=!bad.participants[0].isWinner
 assert.throws(()=>draw(bad))
 console.log('Changed winner flag rejected')
}

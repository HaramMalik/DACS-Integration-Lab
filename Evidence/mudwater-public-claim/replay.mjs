import assert from 'node:assert/strict'
import {createPublicKey,verify,hash} from 'node:crypto'
import {readFileSync} from 'node:fs'
const cj=x=>Array.isArray(x)?'['+x.map(cj).join(',')+']':x!==null&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+cj(x[k])).join(',')+'}':JSON.stringify(x)
const sha=x=>'0x'+hash('sha256',cj(x))
const e=JSON.parse(readFileSync(new URL('./live-evidence.json',import.meta.url),'utf8'))
function check({keys,case:c,historicalClaim:h,lab:l}) {
 const a=c.attestation, r=a.results[0], b=l.reference
 const payload='insumer.attestation.v2\n'+cj({v:2,id:a.id,pass:a.pass,results:a.results,attestedAt:a.attestedAt})
 const ec=keys.find(k=>k.kid===c.kid), pq=keys.find(k=>k.kid===c.pqKid)
 assert.equal(c.kid,'insumer-attest-v2')
 assert.equal(c.pqKid,'insumer-attest-pq1')
 assert(verify('sha256',Buffer.from(payload),{key:createPublicKey({key:ec,format:'jwk'}),dsaEncoding:'ieee-p1363'},Buffer.from(c.sig,'base64')))
 assert(verify(null,Buffer.from('insumer.attestation.pq1\n'+payload),createPublicKey({format:'der',type:'spki',key:Buffer.concat([Buffer.from('308207b2300b0609608648016503040312038207a100','hex'),Buffer.from(pq.pub,'base64url')])}),Buffer.from(c.pqSig,'base64')))
 assert.equal(a.results.length,1)
 assert.deepEqual(r.evaluatedCondition,{type:'nft_ownership',chainId:1,contractAddress:'0x60e4d786628fea6478f785a6d7e704777c86a7c6',operator:'gt',threshold:0})
 assert.equal(sha(r.evaluatedCondition),r.conditionHash)
 assert.equal(a.pass,BigInt(c.collectionBalance)>0n)
 assert.equal(c.exactTokenId,h.tokenId)
 assert.equal(c.exactTokenMatched,c.exactOwner.toLowerCase()===c.requestedWallet.toLowerCase())
 const [t,issued,seen,expires]=[r.blockTimestamp,a.attestedAt,c.observedAt,a.expiresAt].map(Date.parse)
 assert(t<=issued&& issued<=seen&& seen<expires&&seen-t<=120000)
 assert.equal(expires-issued,1800000)
 assert(Number.parseInt(r.blockNumber,16)>h.block)
 assert.deepEqual(b,{schema:'dacs-lab.application-order-reference.v1',orderId:'mudwater-observe-8056',action:'observe-only',campaignId:'mudwater',requestedWallet:h.historicalClaimant,conditionHash:r.conditionHash,attestationId:a.id,caseHash:sha(c),historicalClaimHash:sha(h),timing:'post-claim-observation',settlementAuthorized:false})
 assert.equal(b.requestedWallet,c.requestedWallet)
 assert(verify(null,Buffer.from(b.schema+'\n'+cj(b)),createPublicKey({key:l.key,format:'jwk'}),Buffer.from(l.signature,'base64')))
}
check(e)
console.log('PASS: issuer signatures, observed time, separate exact-token check and DACS evidence link')
for(const [label,mutate] of [
 ['changed verdict',d=>{d.case.attestation.pass=!d.case.attestation.pass}],
 ['changed token ID',d=>{d.case.exactTokenId=8057}],
 ['changed Solana reward',d=>{d.historicalClaim.destination='different'}],
 ['backdated observation',d=>{d.case.observedAt='2026-12-23T03:49:35.000Z'}],
 ['expired observation',d=>{d.case.observedAt=d.case.attestation.expiresAt}],
 ['promoted to authorization',d=>{d.lab.reference.settlementAuthorized=true}]
]) {
 const wrong=structuredClone(e); mutate(wrong); assert.throws(()=>check(wrong)); console.log('REJECT: '+label)
}

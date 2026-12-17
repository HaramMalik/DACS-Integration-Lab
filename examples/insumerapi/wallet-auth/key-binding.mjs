import {createPublicKey,verify,hash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'))
const cj=x=>Array.isArray(x)?'['+x.map(cj).join(',')+']':x!==null&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+cj(x[k])).join(',')+'}':JSON.stringify(x)
const sha=x=>'0x'+hash('sha256',x)

const ecKey=j=>createPublicKey({key:j,format:'jwk'})
const pqKey=j=>createPublicKey({format:'der',type:'spki',key:Buffer.concat([Buffer.from('308207b2300b0609608648016503040312038207a100','hex'),Buffer.from(j.pub,'base64url')])})
const ec=(k,m,s,enc='base64')=>verify('sha256',Buffer.from(m),{key:ecKey(k),dsaEncoding:'ieee-p1363'},Buffer.from(s,enc))
const pq=(k,m,s,enc='base64')=>verify(null,Buffer.from(m),pqKey(k),Buffer.from(s,enc))
const kid='insumer-attest-v2', pqKid='insumer-attest-pq1'

const eq=(a,b)=>cj(a)===cj(b)
function safe(f){try{return !!f()}catch{return false}}
export function bindingChecks(jwks,b,tx,block,receipt){
 const pick=id=>jwks.keys.find(k=>k.kid===id)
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
export function loadBindingEvidence(){
 return {binding:read('../live/key-binding.json'),tx:read('../live/base-tx.json').result,block:read('../live/base-block.json'),receipt:read('../live/base-receipt.json').result};
}
export function verifyBindingEvidence(jwks,evidence){
 const checks=bindingChecks(jwks,evidence.binding,evidence.tx,evidence.block,evidence.receipt);
 assert.ok(Object.values(checks).every(Boolean),'key binding evidence rejected');
 return checks;
}

import assert from 'node:assert/strict';
import {createHash,createPublicKey,verify} from 'node:crypto';
import {verifySubject} from './verify-subject.mjs';
const canonical=x=>Array.isArray(x)?'['+x.map(canonical).join(',')+']':x!==null&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}':JSON.stringify(x);
const sha=x=>'0x'+createHash('sha256').update(x).digest('hex');
// Reference policy: one native Ethereum balance or account-code condition, pinned issuer keys.
export function evaluate(d,wallet,conditions,jwks,now=Date.now()){
 const subject=verifySubject(d,wallet,jwks,now),a=d.attestation;
 assert.equal(conditions.length,1);assert.equal(a.results.length,1);
 const c=conditions[0],r=a.results[0];
 assert.equal(c.chainId,1);
 let expected;
 if(c.type==='account_code'){
  assert.equal(c.expect,'none');
  assert.deepEqual(Object.keys(c).sort(),['chainId','expect','type']);
  expected={type:c.type,chainId:c.chainId,expect:c.expect,operator:'code_state'};
 }else{
  assert.equal(c.type,'token_balance');assert.equal(c.contractAddress,'native');
  assert.ok(typeof c.threshold==='string'&&/^\d+$/.test(c.threshold));
  assert.deepEqual(Object.keys(c).sort(),['chainId','contractAddress','threshold','type']);
  expected={type:c.type,chainId:c.chainId,contractAddress:c.contractAddress,operator:'gte',threshold:c.threshold};
 }
 assert.equal(canonical(r.evaluatedCondition),canonical(expected));
 assert.equal(r.conditionHash,sha(canonical(r.evaluatedCondition)));
 assert.equal(typeof r.met,'boolean');assert.equal(a.pass,r.met);
 assert.equal(a.passCount,r.met?1:0);assert.equal(a.failCount,r.met?0:1);
 const start=Date.parse(a.attestedAt),end=Date.parse(a.expiresAt),block=Date.parse(r.blockTimestamp);
 assert.ok(Number.isFinite(start)&&Number.isFinite(end)&&Number.isFinite(block));
 assert.ok(start<=now+60000&&now<end&&end>start&&end-start<=1800000);
 assert.ok(block<=now+60000&&now-block<=180000);
 const msg='insumer.attestation.v2\n'+canonical({v:2,id:a.id,pass:a.pass,results:a.results,attestedAt:a.attestedAt});
 const pick=id=>jwks.keys.find(k=>k.kid===id);
 const ec=createPublicKey({key:pick(d.kid),format:'jwk'});
 const pq=createPublicKey({format:'der',type:'spki',key:Buffer.concat([Buffer.from('308207b2300b0609608648016503040312038207a100','hex'),Buffer.from(pick(d.pqKid).pub,'base64url')])});
 assert.ok(verify('sha256',Buffer.from(msg),{key:ec,dsaEncoding:'ieee-p1363'},Buffer.from(d.sig,'base64')));
 assert.ok(verify(null,Buffer.from('insumer.attestation.pq1\n'+msg),pq,Buffer.from(d.pqSig,'base64')));
 return {...subject,conditionHash:r.conditionHash,attestationDigest:sha(msg),evaluatedAt:now,validUntil:Math.min(end,block+180000),decision:a.pass?'accept-condition':'refuse-condition'};
}

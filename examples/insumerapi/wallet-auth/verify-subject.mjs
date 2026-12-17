import {createPublicKey,verify} from 'node:crypto';
import assert from 'node:assert/strict';
import {getAddress} from 'ethers';
const canonical=x=>Array.isArray(x)?'['+x.map(canonical).join(',')+']':x!==null&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}':JSON.stringify(x);
function parse(t){
 const parts=t.split('.');assert.equal(parts.length,3);
 assert.ok(parts.every(p=>/^[A-Za-z0-9_-]+$/.test(p)));
 const [h,p,s]=parts;
 return {h:JSON.parse(Buffer.from(h,'base64url')),p:JSON.parse(Buffer.from(p,'base64url')),msg:Buffer.from(h+'.'+p),sig:Buffer.from(s,'base64url')};
}
// Caller must supply independently trusted issuer keys, not keys from the response.
export function verifySubject(d,wallet,jwks,now=Date.now()){
 const j=parse(d.jwt),q=parse(d.pqJwt),a=d.attestation;
 assert.equal(j.h.alg,'ES256');assert.equal(j.h.kid,'insumer-attest-v2');
 assert.equal(q.h.alg,'ML-DSA-65');assert.equal(q.h.kid,'insumer-attest-pq1');
 assert.equal(d.kid,j.h.kid);assert.equal(d.pqKid,q.h.kid);
 const pick=id=>{const keys=jwks.keys.filter(k=>k.kid===id);assert.equal(keys.length,1);return keys[0];};
 const ec=createPublicKey({key:pick(j.h.kid),format:'jwk'});
 const pq=createPublicKey({format:'der',type:'spki',key:Buffer.concat([Buffer.from('308207b2300b0609608648016503040312038207a100','hex'),Buffer.from(pick(q.h.kid).pub,'base64url')])});
 assert.ok(verify('sha256',j.msg,{key:ec,dsaEncoding:'ieee-p1363'},j.sig));
 assert.ok(verify(null,q.msg,pq,q.sig));
 assert.equal(canonical(j.p),canonical(q.p));
 const p=j.p;
 assert.equal(p.iss,'https://api.insumermodel.com');
 assert.equal(getAddress(p.sub),getAddress(wallet));
 assert.equal(p.jti,a.id);assert.equal(typeof p.pass,'boolean');assert.equal(p.pass,a.pass);
 assert.equal(canonical(p.results),canonical(a.results));
 assert.equal(canonical(p.conditionHash),canonical(a.results.map(r=>r.conditionHash)));
 assert.ok(Number.isSafeInteger(p.iat)&&Number.isSafeInteger(p.exp)&&p.exp>p.iat);
 assert.equal(p.iat,Math.floor(Date.parse(a.attestedAt)/1000));
 assert.equal(p.exp,Math.floor(Date.parse(a.expiresAt)/1000));
 assert.ok(Math.floor(now/1000)+60>=p.iat&&Math.floor(now/1000)<p.exp);
 return {subject:getAddress(p.sub),attestationId:p.jti,subjectVerified:true};
}

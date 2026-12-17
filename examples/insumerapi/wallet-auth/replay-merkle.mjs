import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createPublicKey} from 'node:crypto';
import {replayEvidence} from './evidence-store.mjs';
import {verifyAccountCondition} from './account-proof.mjs';
export function replayMerkle(path,{publicKey,audience,orderId,trustedJwks}){
 const decision=replayEvidence(path,{publicKey,audience,orderId,trustedJwks});
 const {envelope,issuer}=JSON.parse(readFileSync(path,'utf8'));
 const anchor=JSON.parse(readFileSync(path+'.anchor.json','utf8'));
 assert.equal(issuer.attestation.results.length,1);
 const checked=verifyAccountCondition({wallet:envelope.body.proof.challenge.wallet,result:issuer.attestation.results[0],...anchor});
 assert.equal(checked.met,issuer.attestation.pass);
 return {...decision,merkleVerified:true,met:checked.met};
}
// Header trust is external: caller must trust retained anchor provenance.
if(process.argv[1]&&import.meta.url===new URL('file://'+process.argv[1]).href){
 const [path,key,jwks,audience,orderId]=process.argv.slice(2);
 assert.ok(path&&key&&jwks&&audience&&orderId,'usage: replay-merkle.mjs evidence public-key jwks audience order-id');
 console.log(JSON.stringify(replayMerkle(path,{publicKey:createPublicKey(readFileSync(key)),trustedJwks:JSON.parse(readFileSync(jwks,'utf8')),audience,orderId})));
}

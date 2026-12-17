import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {retainEvidence,replayEvidence} from './evidence-store.mjs';
import {createPrivateKey,createPublicKey,generateKeyPairSync} from 'node:crypto';
import {signOrder,verifyOrder} from './order-evidence.mjs';
import {evaluate} from './policy.mjs';
import {readFileSync} from 'node:fs';
import {verifySubject} from './verify-subject.mjs';
import assert from 'node:assert/strict';
import { Wallet } from 'ethers';
import { WalletChallenges, challengeMessage } from './challenge.mjs';
import { intentHash, requestEligibility } from './live-request.mjs';
const expected=process.argv.includes('--accept')?'accept-condition':'refuse-condition';
const wallet=Wallet.createRandom();
const store=new WalletChallenges({audience:'dacs-lab-live-reference'});
const conditions=[expected==='accept-condition'?{type:'account_code',chainId:1,expect:'none'}:{type:'token_balance',chainId:1,contractAddress:'native',threshold:'1'}];
const orderId='live-smoke-'+crypto.randomUUID();
const c=store.issue(wallet.address,orderId,intentHash(conditions));
const r=await requestEligibility({store,nonce:c.nonce,signature:await wallet.signMessage(challengeMessage(c)),wallet:wallet.address,orderId,conditions});
let data=r.issuerResult.structuredContent;
if(!data){const entry=r.issuerResult.content?.find(x=>x.type==='text');assert.ok(entry,'missing issuer content');data=JSON.parse(entry.text);}
const d=data.data??data;
assert.ok(d.attestation?.id && typeof d.attestation.pass==='boolean','missing attestation');
assert.ok(typeof d.jwt==='string'&&typeof d.pqJwt==='string','missing signed JWTs');
const jwks=JSON.parse(readFileSync(new URL('../live/jwks.json',import.meta.url),'utf8'));
const now=Date.now();
const subject=verifySubject(d,r.proof.challenge.wallet,jwks,now);
assert.throws(()=>verifySubject(d,Wallet.createRandom().address,jwks,now));
assert.throws(()=>verifySubject({...d,jwt:d.jwt.slice(0,d.jwt.lastIndexOf('.')+1)+'AA'},wallet.address,jwks,now));
assert.throws(()=>verifySubject({...d,pqJwt:d.pqJwt.slice(0,d.pqJwt.lastIndexOf('.')+1)+'AA'},wallet.address,jwks,now));
assert.throws(()=>verifySubject(d,wallet.address,jwks,Date.parse(d.attestation.expiresAt)));
const policy=evaluate(d,wallet.address,conditions,jwks,now);
assert.equal(policy.decision,expected);
assert.throws(()=>evaluate(d,wallet.address,[expected==='accept-condition'?{...conditions[0],expect:'contract'}:{...conditions[0],threshold:'2'}],jwks,now));
assert.throws(()=>evaluate(d,wallet.address,conditions,jwks,Date.parse(d.attestation.results[0].blockTimestamp)+180001));
const permanent=process.env.DACS_PRIVATE_EVIDENCE_FILE;
if(permanent&&!process.env.DACS_APP_SIGNING_KEY_FILE) throw new Error('Persistent evidence requires an independently retained application signing key');
const privateKey=permanent?createPrivateKey(readFileSync(process.env.DACS_APP_SIGNING_KEY_FILE)):generateKeyPairSync('ed25519').privateKey;
const publicKey=createPublicKey(privateKey);
const audience='dacs-lab-live-reference';
const envelope=signOrder({proof:r.proof,conditions,issuer:d,jwks,now,audience,orderId},privateKey);
const replayArgs={envelope,issuer:d,jwks,publicKey,audience,orderId};
assert.equal(verifyOrder(replayArgs).decision,policy.decision);
assert.throws(()=>verifyOrder({...replayArgs,orderId:'other-order'}));
assert.throws(()=>verifyOrder({...replayArgs,envelope:{...envelope,body:{...envelope.body,decision:'tampered'}}}));
assert.throws(()=>verifyOrder({...replayArgs,issuer:{...d,jwt:'tampered'}}));
const dir=mkdtempSync(join(tmpdir(),'dacs-evidence-'));
try {
 const path=join(dir,'order.json');
 retainEvidence(path,{envelope,issuer:d,jwks});
 assert.equal(replayEvidence(path,{publicKey,audience,orderId,trustedJwks:jwks}).decision,policy.decision);
 assert.throws(()=>retainEvidence(path,{envelope,issuer:d,jwks}));
} finally {rmSync(dir,{recursive:true,force:true});}
if(permanent){
 retainEvidence(permanent,{envelope,issuer:d,jwks});
 assert.equal(replayEvidence(permanent,{publicKey,audience,orderId,trustedJwks:jwks}).decision,policy.decision);
}
console.log(JSON.stringify({wallet:subject.subject,attestationId:subject.attestationId,reportedPass:d.attestation.pass,subjectVerified:true,negativeCases:4,decision:policy.decision,policyNegativeCases:2,orderReplayVerified:true,privateStorageReplayVerified:true,orderNegativeCases:3,note:'Pinned issuer keys; no authorization or bearer artifacts published'}));

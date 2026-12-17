import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {retainEvidence,replayEvidence} from './evidence-store.mjs';
import {createPrivateKey,createPublicKey,generateKeyPairSync} from 'node:crypto';
import {signOrder,signOrderTransactional,verifyOrder,AttestationConsumption} from './order-evidence.mjs';
import {evaluate} from './policy.mjs';
import {readFileSync} from 'node:fs';
import {verifySubject} from './verify-subject.mjs';
import assert from 'node:assert/strict';
import { Wallet } from 'ethers';
import { WalletChallenges, challengeMessage } from './challenge.mjs';
import { intentHash, requestEligibility } from './live-request.mjs';
import {verifyAccountCondition} from './account-proof.mjs';
import {DurableConsumption} from './durable-consumption.mjs';
import {quorumHeader} from './quorum-header.mjs';
import {finalizedHeader} from './finalized-header.mjs';
const merkle=process.argv.includes('--merkle');
const expected=process.argv.includes('--accept')?'accept-condition':'refuse-condition';
const wallet=Wallet.createRandom();
const store=new WalletChallenges({audience:'dacs-lab-live-reference'});
const conditions=[expected==='accept-condition'?{type:'account_code',chainId:1,expect:'none'}:{type:'token_balance',chainId:1,contractAddress:'native',threshold:'1'}];
const orderId='live-smoke-'+crypto.randomUUID();
const c=store.issue(wallet.address,orderId,intentHash(conditions));
const r=await requestEligibility({store,nonce:c.nonce,signature:await wallet.signMessage(challengeMessage(c)),wallet:wallet.address,orderId,conditions,merkle});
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
const issued=Date.parse(d.attestation.attestedAt);
assert.doesNotThrow(()=>verifySubject(d,wallet.address,jwks,issued-59000));
assert.throws(()=>verifySubject(d,wallet.address,jwks,issued-61000));
const blockTime=Date.parse(d.attestation.results[0].blockTimestamp);
assert.doesNotThrow(()=>evaluate(d,wallet.address,conditions,jwks,blockTime+179999));
assert.throws(()=>evaluate(d,wallet.address,conditions,jwks,blockTime+180001));
assert.equal(policy.decision,expected);
assert.throws(()=>evaluate(d,wallet.address,[expected==='accept-condition'?{...conditions[0],expect:'contract'}:{...conditions[0],threshold:'2'}],jwks,now));
assert.throws(()=>evaluate(d,wallet.address,conditions,jwks,Date.parse(d.attestation.results[0].blockTimestamp)+180001));
const permanent=process.env.DACS_PRIVATE_EVIDENCE_FILE;
if(permanent&&!process.env.DACS_APP_SIGNING_KEY_FILE) throw new Error('Persistent evidence requires an independently retained application signing key');
const privateKey=permanent?createPrivateKey(readFileSync(process.env.DACS_APP_SIGNING_KEY_FILE)):generateKeyPairSync('ed25519').privateKey;
const publicKey=createPublicKey(privateKey);
const audience='dacs-lab-live-reference';
const consumption=process.env.DACS_CONSUMPTION_DIR?new DurableConsumption(process.env.DACS_CONSUMPTION_DIR):new AttestationConsumption();
let pool;
let transactional;
if(process.env.DACS_DATABASE_URL){const {default:pg}=await import('pg');const {TransactionalConsumption,consumptionSchema}=await import('./transactional-consumption.mjs');pool=new pg.Pool({connectionString:process.env.DACS_DATABASE_URL});await pool.query(consumptionSchema);transactional=new TransactionalConsumption(pool,'insumer-attest-v2');}
const envelope=transactional?await signOrderTransactional({proof:r.proof,conditions,issuer:d,jwks,now,audience,orderId},privateKey,transactional):signOrder({proof:r.proof,conditions,issuer:d,jwks,now,audience,orderId},privateKey,consumption);
const otherOrder=orderId+'-other';
const otherChallenge=store.issue(wallet.address,otherOrder,intentHash(conditions));
const otherProof=store.authenticate(otherChallenge.nonce,await wallet.signMessage(challengeMessage(otherChallenge)),{wallet:wallet.address,orderId:otherOrder,intentHash:intentHash(conditions)});
if(transactional){try{await assert.rejects(signOrderTransactional({proof:otherProof,conditions,issuer:d,jwks,now:Date.now(),audience,orderId:otherOrder},privateKey,transactional),/attestation already consumed/);console.log('Live PostgreSQL order consumption verified');}finally{await pool.end();}}else assert.throws(()=>signOrder({proof:otherProof,conditions,issuer:d,jwks,now:Date.now(),audience,orderId:otherOrder},privateKey,consumption),/attestation already consumed/);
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
if(merkle){
 const result=d.attestation.results[0];
 // Historical proof verification happens after execution-time policy checks.
 const deadline=Date.now()+25*60*1000;
 let anchor;
 while(!anchor){
  try{anchor=process.env.DACS_ETH_RPC_QUORUM?await quorumHeader(result.blockNumber,process.env.DACS_ETH_RPC_QUORUM.split(',')):await finalizedHeader(result.blockNumber);}
  catch(e){if(e.message!=='attested block not finalized'||Date.now()>deadline)throw e;await new Promise(r=>setTimeout(r,30000));}
 }
 const checked=verifyAccountCondition({wallet:wallet.address,result,...anchor});
 assert.equal(checked.met,d.attestation.pass);
 assert.throws(()=>verifyAccountCondition({wallet:wallet.address,result,...anchor,header:{...anchor.header,stateRoot:'0x'+'ff'.repeat(32)}}));
 if(permanent){
  const {writeFileSync}=await import('node:fs');
  writeFileSync(permanent+'.anchor.json',JSON.stringify(anchor),{mode:0o600,flag:'wx'});
 }
 console.log(JSON.stringify({merkleVerified:true,absence:checked.absent,met:checked.met,wrongRootRejected:true}));
}
console.log(JSON.stringify({wallet:subject.subject,attestationId:subject.attestationId,reportedPass:d.attestation.pass,subjectVerified:true,negativeCases:4,decision:policy.decision,policyNegativeCases:2,orderReplayVerified:true,privateStorageReplayVerified:true,orderNegativeCases:3,note:'Pinned issuer keys; no authorization or bearer artifacts published'}));

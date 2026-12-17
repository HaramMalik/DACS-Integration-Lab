import {createHash,sign,verify} from 'node:crypto';
import assert from 'node:assert/strict';
import {getAddress,verifyMessage} from 'ethers';
import {challengeMessage} from './challenge.mjs';
import {intentHash} from './live-request.mjs';
import {evaluate} from './policy.mjs';
const canonical=x=>Array.isArray(x)?'['+x.map(canonical).join(',')+']':x!==null&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}':JSON.stringify(x);
const digest=x=>createHash('sha256').update(canonical(x)).digest('hex');
const message=b=>Buffer.from('dacs-lab.wallet-order-evidence.v1\n'+canonical(b));
function bodyFor({proof,conditions,issuer,jwks,now,audience,orderId}){
 const c=proof.challenge;
 assert.equal(c.schema,'dacs-lab.wallet-challenge.v1');assert.equal(c.audience,audience);assert.equal(c.orderId,orderId);
 assert.equal(c.intentHash,intentHash(conditions));
 assert.equal(getAddress(verifyMessage(challengeMessage(c),proof.signature)),getAddress(c.wallet));
 assert.ok(Number.isSafeInteger(proof.authenticatedAt)&&c.issuedAt<=proof.authenticatedAt&&proof.authenticatedAt<c.expiresAt&&proof.authenticatedAt<=now);
 const policy=evaluate(issuer,c.wallet,conditions,jwks,now);
 assert.ok(Date.parse(issuer.attestation.attestedAt)>=Math.floor(proof.authenticatedAt/1000)*1000-60000);
 return {schema:'dacs-lab.wallet-order-evidence.v1',orderId,audience,proof,conditions,issuerDigest:digest(issuer),...policy};
}
// Retain issuer response privately; it contains bearer JWTs. Trust the application
// signing key out of band. This is not a DACS normative receipt or settlement.
export class AttestationConsumption {
 #seen=new Set();
 consume(id){
  assert.ok(typeof id==='string'&&id.length>0);
  assert.ok(!this.#seen.has(id),'attestation already consumed');
  this.#seen.add(id);
 }
}
// Share one consumption store across all orders. Production requires durable atomic storage.
export function signOrder(args,privateKey,consumption){
 const body=bodyFor(args);
 assert.ok(consumption instanceof AttestationConsumption,'consumption store required');
 const envelope={body,signature:sign(null,message(body),privateKey).toString('base64')};
 consumption.consume(body.attestationId);
 return envelope;
}
export function verifyOrder({envelope,issuer,jwks,publicKey,audience,orderId}){
 const b=envelope.body;
 assert.ok(verify(null,message(b),publicKey,Buffer.from(envelope.signature,'base64')));
 const expected=bodyFor({proof:b.proof,conditions:b.conditions,issuer,jwks,now:b.evaluatedAt,audience,orderId});
 assert.equal(canonical(b),canonical(expected));
 return {decision:b.decision,historical:true,orderId:b.orderId};
}

// Async transactional path: never return an envelope before consumption commits.
export async function signOrderTransactional(args,privateKey,consumption){
 const body=bodyFor(args);
 const envelope={body,signature:sign(null,message(body),privateKey).toString('base64')};
 await consumption.consume(body.attestationId);
 return envelope;
}

 // Contract evidence uses a separate schema and explicit historical RPC trust.
 async function contractBody({proof,conditions,issuer,jwks,now,audience,orderId,provider,chainId}){
  const c=proof.challenge;
  assert.equal(c.schema,'dacs-lab.contract-challenge.v1');
  assert.equal(c.audience,audience+':chain:'+chainId);
  assert.equal(proof.chainId,chainId);
  assert.ok(Array.isArray(conditions)&&conditions.length===1,'exactly one condition required');
  assert.equal(conditions[0].chainId,chainId,'condition chain differs from contract authentication chain');
  assert.equal(c.orderId,orderId);
  assert.equal(c.intentHash,intentHash(conditions));
  assert.ok(Number.isSafeInteger(proof.authenticatedAt)&&c.issuedAt<=proof.authenticatedAt&&proof.authenticatedAt<c.expiresAt&&proof.authenticatedAt<=now);
  assert.ok(Number.isSafeInteger(c.issuanceBlock)&&c.issuanceBlock>=0&&proof.blockTag>=c.issuanceBlock,'authentication block predates challenge');
  const {verifyContractWallet}=await import('./contract-wallet.mjs');
  const block=await provider.getBlock(proof.blockTag);
  assert.ok(block&&block.hash===proof.blockHash,'historical block mismatch');
  assert.ok(block.timestamp*1000<=proof.authenticatedAt,'future authentication block');
  await verifyContractWallet({provider,challenge:c,signature:proof.signature,chainId,blockTag:proof.blockTag});
  const policy=evaluate(issuer,c.wallet,conditions,jwks,now);
  assert.ok(Date.parse(issuer.attestation.attestedAt)>=Math.floor(proof.authenticatedAt/1000)*1000-60000);
  return {schema:'dacs-lab.contract-order-evidence.v1',orderId,audience,proof,conditions,issuerDigest:digest(issuer),...policy};
 }
 export async function signContractOrder(args,privateKey,consumption){
  const body=await contractBody(args);
  const envelope={body,signature:sign(null,message(body),privateKey).toString('base64')};
  await consumption.consume(body.attestationId);
  return envelope;
 }
 // Separate subsequent finality check; does not turn historical replay into live authorization.
 export async function confirmContractOrderFinality({envelope,provider,publicKey}){
  const b=envelope.body;
  assert.ok(verify(null,message(b),publicKey,Buffer.from(envelope.signature,'base64')));
  assert.equal(b.schema,'dacs-lab.contract-order-evidence.v1');
  const {confirmContractWalletFinality}=await import('./contract-wallet.mjs');
  return confirmContractWalletFinality(provider,{chainId:b.proof.chainId,blockNumber:b.proof.blockTag,blockHash:b.proof.blockHash});
 }
 export async function verifyContractOrder({envelope,issuer,jwks,publicKey,audience,orderId,provider,chainId}){
  const b=envelope.body;
  assert.ok(verify(null,message(b),publicKey,Buffer.from(envelope.signature,'base64')));
  const expected=await contractBody({proof:b.proof,conditions:b.conditions,issuer,jwks,now:b.evaluatedAt,audience,orderId,provider,chainId});
  assert.equal(canonical(b),canonical(expected));
  return {decision:b.decision,historical:true,orderId:b.orderId};
 }

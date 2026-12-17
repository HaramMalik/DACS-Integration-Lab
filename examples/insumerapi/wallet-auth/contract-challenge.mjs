import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {getAddress} from 'ethers';
import {intentHash as hashIntent} from './live-request.mjs';
import {captureChallengeBlock,verifyFreshContractWallet} from './contract-wallet.mjs';
export class ContractChallenges {
 #pending=new Map();
 constructor({audience,chainId,clock=Date.now,store}){assert.ok(typeof audience==='string'&&audience.length);assert.ok(Number.isSafeInteger(chainId)&&chainId>0);this.audience=audience;this.chainId=chainId;this.clock=clock;this.store=store;}
 async issue(wallet,orderId,intentHash,provider,conditions){
  assert.ok(Array.isArray(conditions)&&conditions.length===1,'exactly one condition required');
  assert.equal(conditions[0].chainId,this.chainId,'condition chain differs from contract authentication chain');
  assert.equal(intentHash,hashIntent(conditions),'condition intent mismatch');
  assert.equal((await provider.getNetwork()).chainId,BigInt(this.chainId));
  const issuanceBlock=await captureChallengeBlock(provider);
  assert.ok(typeof orderId==='string'&&orderId.length);assert.match(intentHash,/^0x[0-9a-f]{64}$/);
  const issuedAt=this.clock(),nonce=randomBytes(32).toString('hex');
  const challenge=Object.freeze({schema:'dacs-lab.contract-challenge.v1',audience:this.audience+':chain:'+this.chainId,wallet:getAddress(wallet),orderId,intentHash,nonce,issuanceBlock,issuedAt,expiresAt:issuedAt+60000});
  if(this.store)await this.store.put(challenge);else this.#pending.set(nonce,challenge);return challenge;
 }
 async authenticate(nonce,signature,{provider,blockTag,wallet,orderId,intentHash}){
  const c=this.store?await this.store.get(nonce):this.#pending.get(nonce);assert.ok(c&&this.clock()>=c.issuedAt&&this.clock()<c.expiresAt,'unknown or expired challenge');
  assert.equal(c.audience,this.audience+':chain:'+this.chainId);assert.equal(c.wallet,getAddress(wallet));assert.equal(c.orderId,orderId);assert.equal(c.intentHash,intentHash);
  const evidence=await verifyFreshContractWallet({provider,challenge:c,signature,chainId:this.chainId,issuanceBlock:c.issuanceBlock});
  if(blockTag!==undefined)assert.equal(blockTag,evidence.blockNumber,'caller block is not latest');
  const now=this.clock();assert.ok(now>=c.issuedAt&&now<c.expiresAt,'expired challenge');
  if(this.store)await this.store.consume(c,now);else{assert.equal(this.#pending.get(nonce),c,'challenge already consumed');this.#pending.delete(nonce);}
  return Object.freeze({challenge:c,signature,authenticatedAt:now,chainId:this.chainId,blockTag:evidence.blockNumber,blockHash:evidence.blockHash});
 }
}

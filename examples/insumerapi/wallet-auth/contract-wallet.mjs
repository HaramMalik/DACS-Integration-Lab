import assert from 'node:assert/strict';
import {Interface,hashMessage,getAddress} from 'ethers';
import {challengeMessage} from './challenge.mjs';
const abi=new Interface(['function isValidSignature(bytes32 hash, bytes signature) view returns (bytes4)']);
// Explicit chain and numbered block; live authentication may precede finality. Provider trust is external.
export async function verifyContractWallet({provider,challenge,signature,chainId,blockTag}){
 assert.equal((await provider.getNetwork()).chainId,BigInt(chainId));
 assert.ok(typeof blockTag==='number'&&Number.isSafeInteger(blockTag)&&blockTag>=0);
 const to=getAddress(challenge.wallet);
 assert.notEqual(await provider.getCode(to,blockTag),'0x','not a deployed contract');
 const data=abi.encodeFunctionData('isValidSignature',[hashMessage(challengeMessage(challenge)),signature]);
 const result=await provider.call({to,data,blockTag});
 assert.equal(abi.decodeFunctionResult('isValidSignature',result)[0].toLowerCase(),'0x1626ba7e','invalid contract signature');
 return true;
}

 // Direct RPC avoids ethers short-lived caching of latest and numbered headers.
 async function freshBlock(provider,tag) {
   const raw=await provider.send('eth_getBlockByNumber',[typeof tag==='number'?'0x'+tag.toString(16):tag,false]);
   return raw&&{number:Number(BigInt(raw.number)),hash:raw.hash};
 }
 // Live authentication helpers; callers must persist issuanceBlock with the challenge.
 export async function captureChallengeBlock(provider) {
   const block = await freshBlock(provider,'latest');
   assert.ok(block && Number.isSafeInteger(block.number) && block.number >= 0 && block.hash, 'missing issuance block');
   return block.number;
 }
 export async function verifyFreshContractWallet({provider,challenge,signature,chainId,issuanceBlock}) {
   assert.ok(Number.isSafeInteger(issuanceBlock) && issuanceBlock >= 0, 'missing issuance block');
   const block = await freshBlock(provider,'latest');
   assert.ok(block && block.hash && Number.isSafeInteger(block.number) && block.number >= issuanceBlock, 'authentication block predates challenge');
   await verifyContractWallet({provider,challenge,signature,chainId,blockTag:block.number});
   const checked = await freshBlock(provider,block.number);
   assert.equal(checked?.hash,block.hash,'authentication block changed');
   return Object.freeze({chainId:String(chainId),blockNumber:block.number,blockHash:block.hash});
 }
 export async function confirmContractWalletFinality(provider,evidence) {
   assert.equal((await provider.getNetwork()).chainId,BigInt(evidence.chainId));
   const finalized = await freshBlock(provider,'finalized');
   assert.ok(finalized && finalized.number >= evidence.blockNumber,'authentication block not finalized');
   const block = await freshBlock(provider,evidence.blockNumber);
   assert.equal(block?.hash,evidence.blockHash,'authentication block reorganized');
   return true;
 }

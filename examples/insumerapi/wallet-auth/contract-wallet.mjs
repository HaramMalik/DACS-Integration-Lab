import assert from 'node:assert/strict';
import {Interface,hashMessage,getAddress} from 'ethers';
import {challengeMessage} from './challenge.mjs';
const abi=new Interface(['function isValidSignature(bytes32 hash, bytes signature) view returns (bytes4)']);
// Explicit chain and finalized block; provider trust is external.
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

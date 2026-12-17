import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Interface,Wallet} from 'ethers';
import {verifyContractWallet} from './contract-wallet.mjs';
import {WalletChallenges} from './challenge.mjs';
const abi=new Interface(['function isValidSignature(bytes32 hash, bytes signature) view returns (bytes4)']);
test('contract wallet verifier checks magic value, chain, code and block',async()=>{
 const wallet=Wallet.createRandom().address;
 const challenge=new WalletChallenges({audience:'test'}).issue(wallet,'order','0x'+'ab'.repeat(32));
 const provider={getNetwork:async()=>({chainId:1n}),getCode:async()=> '0x6000',call:async tx=>{assert.equal(tx.to,wallet);assert.equal(tx.blockTag,100);assert.equal(abi.decodeFunctionData('isValidSignature',tx.data)[1],'0x1234');return abi.encodeFunctionResult('isValidSignature',['0x1626ba7e']);}};
 const args={provider,challenge,signature:'0x1234',chainId:1,blockTag:100};
 assert.equal(await verifyContractWallet(args),true);
 await assert.rejects(verifyContractWallet({...args,chainId:2}));
 await assert.rejects(verifyContractWallet({...args,provider:{...provider,getCode:async()=> '0x'}}));
 await assert.rejects(verifyContractWallet({...args,provider:{...provider,call:async()=>abi.encodeFunctionResult('isValidSignature',['0xffffffff'])}}));
});

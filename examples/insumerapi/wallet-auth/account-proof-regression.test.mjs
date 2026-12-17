import test from 'node:test';
import assert from 'node:assert/strict';
import {encodeRlp,keccak256,toBeHex} from 'ethers';
import {verifyAccountCondition} from './account-proof.mjs';
const wallet='0x'+'12'.repeat(20), emptyCode=keccak256('0x'),emptyTrie=keccak256('0x80'),zero='0x'+'00'.repeat(32);
const q=n=>n===0n?'0x':toBeHex(n);
function fixture(balance,met,absent=false,canonical=true){
 const value=encodeRlp(['0x',q(balance),emptyTrie,emptyCode]);
 const leaf=encodeRlp(['0x20'+keccak256(wallet).slice(2),value]);
 const header={number:'0x1',timestamp:'0x1',stateRoot:absent?emptyTrie:keccak256(leaf)};
 return {wallet,header,finalizedHeight:1,result:{blockNumber:1,blockTimestamp:new Date(1000).toISOString(),met,evaluatedCondition:{chainId:1,type:'token_balance',contractAddress:'native',operator:'gte',threshold:'1'},proof:{type:'merkle',subject:'account_balance',accountProof:absent?[]:[leaf],balance:q(balance),nonce:'0x0',codeHash:absent&&!canonical?zero:emptyCode,storageHash:absent&&!canonical?zero:emptyTrie}}};
}
test('native threshold is in ETH not wei',()=>{
 for(const [balance,met] of [[1n,false],[10n**18n-1n,false],[10n**18n,true],[10n**18n+1n,true]]){
  assert.equal(verifyAccountCondition(fixture(balance,met)).met,met);
  assert.throws(()=>verifyAccountCondition(fixture(balance,!met)));
 }
});
test('absent account supports both documented hash encodings',()=>{
 for(const canonical of [true,false])assert.equal(verifyAccountCondition(fixture(0n,false,true,canonical)).absent,true);
 const bad=fixture(0n,false,true);bad.result.proof.codeHash='0x'+'ff'.repeat(32);
 assert.throws(()=>verifyAccountCondition(bad));
});

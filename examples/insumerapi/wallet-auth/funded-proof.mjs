import assert from 'node:assert/strict';
import {decodeRlp} from 'ethers';
import {accountValue} from './account-proof.mjs';
import {quorumHeader} from './quorum-header.mjs';
const providers=process.env.DACS_ETH_RPC_QUORUM.split(',');
const wallet='0x00000000219ab540356cBB839Cbe05303d7705Fa';
async function rpc(method,params){
 const r=await fetch(providers[0],{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:AbortSignal.timeout(30000)});
 assert.ok(r.ok);const j=await r.json();assert.ok(!j.error&&j.result);return j.result;
}
const finalized=await rpc('eth_getBlockByNumber',['finalized',false]);
const anchor=await quorumHeader(finalized.number,providers);
const proof=await rpc('eth_getProof',[wallet,[],finalized.number]);
const value=accountValue(anchor.header.stateRoot,wallet,proof.accountProof);
assert.notEqual(value,null,'expected funded account inclusion');
const fields=decodeRlp(value);
assert.equal(fields.length,4);
assert.ok(BigInt(fields[1])>0n);
assert.equal(BigInt(fields[1]),BigInt(proof.balance));
assert.equal(fields[3].toLowerCase(),proof.codeHash.toLowerCase());
assert.throws(()=>accountValue('0x'+'ff'.repeat(32),wallet,proof.accountProof));
console.log(JSON.stringify({fundedInclusionVerified:true,wrongRootRejected:true,block:finalized.number,source:'public Ethereum RPC; not an Insumer attestation or wallet control proof'}));

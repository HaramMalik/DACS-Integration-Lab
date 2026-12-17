import assert from 'node:assert/strict';
import {decodeRlp,keccak256,getAddress} from 'ethers';
const zero='0x'+'00'.repeat(32);
const emptyCode=keccak256('0x');
const emptyTrie=keccak256('0x80');
const nibbles=x=>x.slice(2).toLowerCase().split('').map(c=>parseInt(c,16));
const quantity=x=>x==='0x'?0n:BigInt(x);
// Root must come from an independently trusted finalized Ethereum header.
export function accountValue(root,wallet,nodes){
 assert.match(root,/^0x[0-9a-fA-F]{64}$/);
 assert.ok(Array.isArray(nodes)&&nodes.length<=128);
 const map=new Map(nodes.map(n=>[keccak256(n),decodeRlp(n)]));
 const key=nibbles(keccak256(getAddress(wallet)));
 let ref=root.toLowerCase(),offset=0;
 if(ref===emptyTrie&&nodes.length===0)return null;
 for(let i=0;i<128;i++){
  const node=Array.isArray(ref)?ref:map.get(ref);
  assert.ok(Array.isArray(node),'missing proof node');
  if(node.length===17){
   if(offset===key.length)return node[16]==='0x'?null:node[16];
   ref=node[key[offset++]];if(ref==='0x')return null;
  }else{
   assert.equal(node.length,2);
   const p=nibbles(node[0]);assert.ok(p.length>0&&p[0]<=3);
   const leaf=(p[0]&2)!==0,odd=(p[0]&1)!==0;
   if(!odd)assert.equal(p[1],0);
   const path=p.slice(odd?1:2);
   assert.ok(leaf||path.length>0);
   if(path.some((v,j)=>key[offset+j]!==v))return null;
   offset+=path.length;
   if(leaf)return offset===key.length?node[1]:null;
   ref=node[1];assert.notEqual(ref,'0x');
  }
 }
 throw Error('proof traversal limit');
}
export function verifyAccountCondition({wallet,result,header,finalizedHeight}){
 assert.equal(result.evaluatedCondition.chainId,1);
 assert.equal(BigInt(header.number),BigInt(result.blockNumber));
 assert.ok(BigInt(header.number)<=BigInt(finalizedHeight));
 assert.equal(Number(BigInt(header.timestamp))*1000,Date.parse(result.blockTimestamp));
 const p=result.proof,c=result.evaluatedCondition;
 assert.equal(p.type,'merkle');
 assert.notEqual(p.available,false);
 assert.equal(p.subject,c.type==='account_code'?'account_code':'account_balance');
 const value=accountValue(header.stateRoot,wallet,p.accountProof);
 let balance,codeHash;
 if(value===null){
  assert.equal(quantity(p.balance),0n);assert.equal(quantity(p.nonce),0n);
  assert.ok([zero,emptyCode].includes(p.codeHash.toLowerCase()),'invalid absent code hash');assert.ok([zero,emptyTrie].includes(p.storageHash.toLowerCase()),'invalid absent storage hash');
  balance=0n;codeHash=emptyCode;
 }else{
  const fields=decodeRlp(value);assert.equal(fields.length,4);
  assert.equal(quantity(fields[0]),quantity(p.nonce));
  balance=quantity(fields[1]);assert.equal(balance,quantity(p.balance));
  assert.equal(fields[2].toLowerCase(),p.storageHash.toLowerCase());
  codeHash=fields[3].toLowerCase();assert.equal(codeHash,p.codeHash.toLowerCase());
 }
 let met;
 if(c.type==='account_code'){assert.equal(c.expect,'none');met=codeHash===emptyCode;}
 else{assert.equal(c.type,'token_balance');assert.equal(c.contractAddress,'native');assert.equal(c.operator,'gte');assert.ok(typeof c.threshold==='string'&&/^\d+$/.test(c.threshold),'whole display-unit threshold required');met=balance>=BigInt(c.threshold)*10n**18n;}
 assert.equal(met,result.met);
 return {verified:true,absent:value===null,met};
}

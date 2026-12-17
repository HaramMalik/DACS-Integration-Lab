import test from 'node:test';
import assert from 'node:assert/strict';
import { Wallet } from 'ethers';
import { WalletChallenges, challengeMessage } from './challenge.mjs';
import { intentHash, requestEligibility } from './live-request.mjs';
async function setup(){
 const wallet=Wallet.createRandom(),conditions=[{type:'token_balance',chainId:1,contractAddress:'native',threshold:'1'}],orderId='test-order';
 const store=new WalletChallenges({audience:'dacs-lab-test'});
 const c=store.issue(wallet.address,orderId,intentHash(conditions));
 return {store,nonce:c.nonce,signature:await wallet.signMessage(challengeMessage(c)),wallet:wallet.address,orderId,conditions};
}
const envelope={jsonrpc:'2.0',id:1,result:{content:[{type:'text',text:'fixture only'}]}};
test('authenticated wallet and condition transmitted; result remains unverified',async()=>{
 const args=await setup();
 const r=await requestEligibility({...args,transport:async(url,opts)=>{
 assert.equal(url,'https://api.insumermodel.com/mcp');
 const body=JSON.parse(opts.body);
 assert.equal(body.params.name,'insumer_attest');
 assert.deepEqual(body.params.arguments,{wallet:args.wallet,conditions:args.conditions,format:'jwt'});
 return Response.json(envelope);
 }});
 assert.equal(r.decision,'unverified');
});
test('wrong signature never reaches issuer',async()=>{
 const args=await setup();let called=false;
 await assert.rejects(requestEligibility({...args,signature:await Wallet.createRandom().signMessage('wrong'),transport:async()=>{called=true;}}));
 assert.equal(called,false);
});
test('changed condition never reaches issuer',async()=>{
 const args=await setup();let called=false;
 await assert.rejects(requestEligibility({...args,conditions:[{...args.conditions[0],threshold:'2'}],transport:async()=>{called=true;}}));
 assert.equal(called,false);
});
test('HTTP and MCP errors fail closed',async()=>{
 await assert.rejects(requestEligibility({...await setup(),transport:async()=>new Response('',{status:429})}));
 await assert.rejects(requestEligibility({...await setup(),transport:async()=>Response.json({jsonrpc:'2.0',id:1,error:{code:-32603}})}));
});
test('SSE response parsed without authorizing',async()=>{
 const r=await requestEligibility({...await setup(),transport:async()=>new Response('event: message\ndata: '+JSON.stringify(envelope)+'\n\n',{headers:{'content-type':'text/event-stream'}})});
 assert.equal(r.decision,'unverified');
});

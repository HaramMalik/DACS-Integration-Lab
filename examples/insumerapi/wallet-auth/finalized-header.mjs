import assert from 'node:assert/strict';
export async function finalizedHeader(blockNumber,{rpc=process.env.DACS_ETH_RPC,transport=fetch}={}){
 assert.ok(rpc&&new URL(rpc).protocol==='https:','trusted HTTPS Ethereum RPC required');
 async function call(method,params){
  const res=await transport(rpc,{method:'POST',redirect:'error',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:AbortSignal.timeout(20000)});
  assert.ok(res.ok,'RPC HTTP failure '+new URL(rpc).hostname+' '+res.status);const j=await res.json();assert.ok(j.id===1&&!j.error&&j.result!=null,'RPC result unavailable');return j.result;
 }
 assert.equal(BigInt(await call('eth_chainId',[])),1n);
 const height=BigInt(blockNumber);
 const final=await call('eth_getBlockByNumber',['finalized',false]);
 assert.ok(BigInt(final.number)>=height,'attested block not finalized');
 const header=await call('eth_getBlockByNumber',['0x'+height.toString(16),false]);
 assert.equal(BigInt(header.number),height);
 return {header,finalizedHeight:final.number};
}

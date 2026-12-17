import { getAddress } from 'ethers';
import { createHash } from 'node:crypto';
const canonical=x=>Array.isArray(x)?'['+x.map(canonical).join(',')+']':x!==null&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}':JSON.stringify(x);
export function intentHash(conditions) {
  return '0x'+createHash('sha256').update(canonical(conditions)).digest('hex');
}
// Transport only: returned issuer data is untrusted until signature, subject,
// condition and freshness verification. Never log or publish bearer JWTs.
export async function requestEligibility({store,nonce,signature,wallet,orderId,conditions,merkle=false,transport=fetch,provider}) {
  const snapshot=structuredClone(conditions);
  if (!Array.isArray(snapshot)||snapshot.length!==1) throw new Error('reference requires one condition');
  if(provider){
    const c=snapshot[0];
    if(c.type!=='token_balance'||c.chainId!==1||c.contractAddress!=='native'||c.threshold!=='1') throw new Error('contract live reference requires Ethereum native balance threshold 1');
  }
  const proof=await store.authenticate(nonce,signature,{wallet,orderId,intentHash:intentHash(snapshot),...(provider?{provider}:{})});
  if(proof.challenge.schema==='dacs-lab.contract-challenge.v1'&&(!provider||proof.chainId!==snapshot[0].chainId)) throw new Error('contract authentication chain mismatch');
  const request={wallet:getAddress(proof.challenge.wallet),conditions:snapshot,format:'jwt',...(merkle?{proof:'merkle'}:{})};
  const response=await transport('https://api.insumermodel.com/mcp',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(20000),
    headers:{'Content-Type':'application/json','Accept':'application/json, text/event-stream'},
    body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'insumer_attest',arguments:request}})
  });
  if(!response.ok) throw new Error('issuer HTTP '+response.status);
  const body=await response.text();
  const messages=response.headers.get('content-type')?.includes('text/event-stream')
    ? body.split(/\r?\n\r?\n/).map(event=>event.split(/\r?\n/).filter(line=>line.startsWith('data:')).map(line=>line.slice(5).trimStart()).join('\n')).filter(Boolean).map(JSON.parse)
    : [JSON.parse(body)];
  const envelope=messages.find(m=>m.id===1&&m.jsonrpc==='2.0');
  if(!envelope||envelope.error||!envelope.result||envelope.result.isError) {
    // Do not emit arbitrary issuer text: it could contain credentials or signed artifacts.
    const code=Number.isInteger(envelope?.error?.code)?envelope.error.code:'none';
    const diagnostic=String(envelope?.error?.message??envelope?.result?.content?.filter(x=>x.type==='text').map(x=>x.text).join(' ')??'');
    const categories=[['quota-or-rate-limit',/quota|rate.limit|allowance|too many/i],['validation',/validation|invalid|threshold|positive|minimum/i],['authentication',/unauthorized|api.key|authentication/i]];
    const category=categories.find(([,pattern])=>pattern.test(diagnostic))?.[0]??'unknown';
    throw new Error('issuer MCP failure: code='+code+' category='+category);
  }
  return {proof,request,issuerResult:envelope.result,receivedAt:Date.now(),decision:'unverified'};
}

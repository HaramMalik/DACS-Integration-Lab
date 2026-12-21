// Opt-in, read-only MCP requests. Never persist or print response tokens.
import {createPublicKey,verify,hash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'))
const cj=x=>Array.isArray(x)?'['+x.map(cj).join(',')+']':x!==null&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+cj(x[k])).join(',')+'}':JSON.stringify(x)
const sha=x=>'0x'+hash('sha256',x)
const jwks=read('./evidence.json')
const ecKey=j=>createPublicKey({key:j,format:'jwk'})
const pqKey=j=>createPublicKey({format:'der',type:'spki',key:Buffer.concat([Buffer.from('308207b2300b0609608648016503040312038207a100','hex'),Buffer.from(j.pub,'base64url')])})
const ec=(k,m,s,enc='base64')=>verify('sha256',Buffer.from(m),{key:ecKey(k),dsaEncoding:'ieee-p1363'},Buffer.from(s,enc))
const pq=(k,m,s,enc='base64')=>verify(null,Buffer.from(m),pqKey(k),Buffer.from(s,enc))
const kid='insumer-attest-v2', pqKid='insumer-attest-pq1'
const pick=id=>jwks.keys.find(k=>k.kid===id)
const eq=(a,b)=>cj(a)===cj(b)
function safe(f){try{return !!f()}catch{return false}}
const pre=a=>'insumer.attestation.v2\n'+cj({v:2,id:a.id,pass:a.pass,results:a.results,attestedAt:a.attestedAt})
function jwtCheck(d,requestedWallet,now){
 const parse=t=>{const [h,p,s,...rest]=t.split('.');assert.equal(rest.length,0);return {h:JSON.parse(Buffer.from(h,'base64url')),p:JSON.parse(Buffer.from(p,'base64url')),msg:h+'.'+p,s}}
 return safe(()=>{
  const j=parse(d.jwt), q=parse(d.pqJwt), a=d.attestation
  return j.h.alg==='ES256'&&j.h.kid===kid&&q.h.alg==='ML-DSA-65'&&q.h.kid===pqKid&&ec(pick(kid),j.msg,j.s,'base64url')&&pq(pick(pqKid),q.msg,q.s,'base64url')&&eq(j.p,q.p)&&j.p.iss==='https://api.insumermodel.com'&&j.p.sub.toLowerCase()===requestedWallet.toLowerCase()&&j.p.jti===a.id&&j.p.pass===a.pass&&eq(j.p.results,a.results)&&eq(j.p.conditionHash,a.results.map(r=>r.conditionHash))&&j.p.exp===Math.floor(Date.parse(a.expiresAt)/1000)&&j.p.iat===Math.floor(Date.parse(a.attestedAt)/1000)&&Math.floor(now/1000)>=j.p.iat&&Math.floor(now/1000)<j.p.exp
 })
}

import {execFileSync} from 'node:child_process'
assert.equal(process.argv[2],'--run','Explicit --run required for two hosted calls')
const call=req=>JSON.parse(execFileSync('curl',['-fsS','--max-time','45','-H','Content-Type: application/json','-H','Accept: application/json, text/event-stream','-d','@-','https://api.insumermodel.com/mcp'],{input:JSON.stringify(req)}))
for (const {body} of jwks.orders){
 const wallet=body.requestedWallet
 const condition={type:'nft_ownership',chainId:1,contractAddress:'0xa2d65c475c4378d6bd955fe21ef219f0199e6ba2',threshold:'1'}
 const {result}=call({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'insumer_attest',arguments:{wallet,conditions:[condition],format:'jwt'}}})
 const now=Date.now()
 assert(result&&!result.isError,'No successful MCP response')
 const d=(result.structuredContent||JSON.parse(result.content[0].text)).data
 const a=d.attestation,r=a.results[0]
 assert(jwtCheck(d,wallet,now),'Signed subject or time check failed')
 assert.equal(d.kid,kid)
 assert.equal(d.pqKid,pqKid)
 assert(ec(pick(kid),pre(a),d.sig))
 assert(pq(pick(pqKid),'insumer.attestation.pq1\n'+pre(a),d.pqSig))
 assert.equal(a.results.length,1)
 assert.equal(r.conditionHash,body.conditionHash)
 assert.equal(sha(cj(r.evaluatedCondition)),body.conditionHash)
 assert.equal(a.pass,r.met)
 assert.equal(typeof a.pass,'boolean')
 assert.equal(a.passCount,Number(a.pass))
 assert.equal(a.failCount,Number(!a.pass))
 const age=now-Date.parse(r.blockTimestamp)
 assert(age>=0&&age<=120000&&Date.parse(a.attestedAt)<=now&&now<Date.parse(a.expiresAt))
 console.log(body.orderId,a.id,r.blockNumber,a.pass,'verified at',new Date(now).toISOString())
}

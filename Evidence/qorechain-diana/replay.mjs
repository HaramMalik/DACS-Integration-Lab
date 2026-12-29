import './examples/lifecycle.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash,createPublicKey,verify,generateKeyPairSync,sign} from 'node:crypto'
import assert from 'node:assert/strict'
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8').trim()
const sha=b=>createHash('sha256').update(b).digest('hex')
const row=JSON.parse(read('fixtures/lifecycle.json')).artifacts[4]
const expected='dacs-lab:v1:'+row.contentHash
const addr='qor1qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq8ghujl'
const wire=read('unsigned.hex')
assert.match(wire,/^(?:[a-f0-9]{2})+$/)
const bytes=Buffer.from(wire,'hex')
// Decoder restricted to these exact ordered length-delimited sample fields.
function parts(b,fields){
 let p=0
 const next=()=>{assert(p<b.length,'truncated');return b[p++]}
 const out=fields.map(field=>{
   assert.equal(next(),8*field+2,'unexpected tag')
   let n=next()
   if(n>=128){const more=next();assert(more>0 && more<128);n=(n-128)+more*128}
   assert(p+n<=b.length,'truncated data')
   const s=b.subarray(p,p+n); p+=n; return s
 })
 assert.equal(p,b.length,'extra data')
 return out
}
function check(b){
 const [msg,memo]=parts(b,[1,2])
 const [url,send]=parts(msg,[1,2])
 assert(url.equals(Buffer.from('/cosmos.bank.v1beta1.MsgSend')))
 const [from,to,c]=parts(send,[1,2,3])
 assert(from.equals(Buffer.from(addr)) && to.equals(from))
 const [denom,amount]=parts(c,[1,2])
 assert.equal(denom.toString(),'uqor')
 assert.equal(amount.toString(),'1')
 assert(memo.length<=256 && memo.equals(Buffer.from(expected)))
}
check(bytes)
console.log('Unsigned MsgSend body decoded:',bytes.length,'bytes. Memo:',Buffer.byteLength(expected),'/ 256 bytes')
console.log(expected)
console.log('Unsigned body SHA-256 (not a transaction ID):',sha(bytes))
function flipped(b,i){let copy=Buffer.from(b); copy[i]^=1; return copy}
for(const [name,b] of [['different commitment',flipped(bytes,bytes.length-1)],['different recipient',flipped(bytes,bytes.lastIndexOf(addr)+5)],['missing memo',bytes.subarray(0,bytes.length-85)],['duplicate memo',Buffer.concat([bytes,bytes.subarray(-85)])],['truncation',bytes.subarray(0,-1)]]){
 assert.throws(()=>check(b),assert.AssertionError); console.log('Rejected:',name)
}
console.log('Transport replay PASS. No network transaction.')
if(process.argv.includes('--transport-only'))process.exit(0)
// Optional standalone experiment. No chain signing or modification of DACS.
const statement=Buffer.from(['lab-detached-v1','qorechain-diana',row.artifact.jobId,expected,sha(bytes)].join('\n'))
if(process.argv.includes('--generate')){
 const pair=generateKeyPairSync('ml-dsa-87')
 writeFileSync('detached.json',JSON.stringify({publicKey:pair.publicKey.export({format:'pem',type:'spki'}),signature:sign(null,statement,pair.privateKey).toString('base64')},null,2)+'\n',{flag:'wx'})
}
const x=JSON.parse(read('detached.json'))
const key=createPublicKey(x.publicKey),sig=Buffer.from(x.signature,'base64')
assert.equal(key.asymmetricKeyType,'ml-dsa-87')
assert(verify(null,statement,key,sig))
assert(!verify(null,flipped(statement,20),key,sig))
assert(!verify(null,statement,key,flipped(sig,0)))
console.log('Optional detached lab signature verified:',sig.length,'bytes. Changed statement and changed signature rejected.')

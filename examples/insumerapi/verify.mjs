import { createPublicKey, verify, hash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const [vectors,jwks]=JSON.parse(readFileSync(new URL('./inputs.json', import.meta.url),'utf8'))
const data=vectors.vectors['12-pq-companion-v2'].response.data
// Only the JSON subset in this specific fixture. No generic JCS implementation claimed.
function canonical(x) {
 if(Array.isArray(x)) return '['+x.map(canonical).join(',')+']'
 if(x && typeof x==='object') return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}'
 return JSON.stringify(x)
}
const ec='insumer-attest-v2', pq='insumer-attest-pq1'
const find=k=>jwks.keys.find(x=>x.kid===k)
const publicEC=createPublicKey({key:find(ec),format:'jwk'})
const publicPQ=createPublicKey({format:'der',type:'spki',key:Buffer.concat([
 Buffer.from('308207b2300b0609608648016503040312038207a100','hex'),Buffer.from(find(pq).pub,'base64url')])})
const expected={order:'demo-order-01',id:'ATST-EBCC03C22FF000FA',at:Date.parse('2026-09-01T23:50:00Z')}
function preimage({id,pass,results,attestedAt}) {
 return 'insumer.attestation.v2\n'+canonical({v:2,id,pass,results,attestedAt})
}
const digest=a=>hash('sha256',preimage(a))
function expiry(a) {
 const delegated=a.results.some(r=>r.type==='erc7710_delegation'||r.evaluatedCondition?.type==='erc7710_delegation')
 const start=Date.parse(a.attestedAt)
 const cap=start+(delegated?5:30)*60000
 const iso=a.expiresAt
 if(typeof iso!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(iso)) return 'invalid expiry'
 const end=Date.parse(iso)
 if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start||new Date(end).toISOString()!==iso.replace(/(\d\d:\d\d:\d\d)Z$/, '$1.000Z')) return 'invalid expiry'
 if(end>cap) return 'tampered'
 return end
}
// Section 12 checks for the JSON subset in this v2 fixture.
function conditionsOK({results}) {
 return results.every(({evaluatedCondition:c,conditionHash})=>
  c!==null && typeof c==='object' && !Array.isArray(c) &&
  conditionHash==='0x'+hash('sha256',canonical(c)))
}
function countsOK(a) {
 if(!Object.hasOwn(a,'passCount') && !Object.hasOwn(a,'failCount')) return true
 return a.passCount===a.results.filter(r=>r.met===true).length &&
        a.failCount===a.results.filter(r=>r.met===false).length
}
const ref={kid:ec,order:expected.order,id:expected.id,digest:digest(data.attestation),until:expiry(data.attestation)}
function check(d,r,at) {
 const a=d.attestation, msg=preimage(a)
 if(d.kid!==ec||d.pqKid!==pq) return 'key'
 if(!d.sig||!verify('sha256',Buffer.from(msg),{key:publicEC,dsaEncoding:'ieee-p1363'},Buffer.from(d.sig,'base64'))) return 'ES256'
 if(!d.pqSig||!verify(null,Buffer.from('insumer.attestation.pq1\n'+msg),publicPQ,Buffer.from(d.pqSig,'base64'))) return 'ML-DSA-65'
 if(!conditionsOK(a)) return 'condition hash'
 if(!countsOK(a)) return 'counts'
 const end=expiry(a)
 if(typeof end==='string') return end
 if(!a.pass || a.results.length!==1 || a.results[0].type!=='token_balance') return 'scope'
 if(r.kid!==d.kid||r.order!==expected.order||a.id!==expected.id||r.id!==a.id||r.digest!==digest(a)) return 'association'
 const start=Date.parse(a.attestedAt)
 if(!Number.isSafeInteger(r.until)||!(r.until>start && r.until<=end)) return 'window'
 if(!Number.isSafeInteger(at)||!(at>=start && at<r.until)) return 'time'
 return 'match'
}
const flip=s=>{const b=Buffer.from(s,'base64');b[0]^=1;return b.toString('base64')}
function test(label,want,edit=()=>{},at=expected.at){
 const d=structuredClone(data),r={...ref};edit(d,r)
 const result=check(d,r,at)
 console.log(label,'=>',result)
 assert.equal(result,want)
}
test('historical order','match')
test('changed result','ES256',d=>d.attestation.results[0].met=false)
test('wrong attestation ID','association',(_,r)=>r.id='other')
test('wrong order','association',(_,r)=>r.order='other')
test('changed digest','association',(_,r)=>r.digest='other')
test('unknown kid','key',d=>d.kid='other')
test('unknown pqKid','key',d=>d.pqKid='other')
test('changed sig','ES256',d=>d.sig=flip(d.sig))
test('changed pqSig','ML-DSA-65',d=>d.pqSig=flip(d.pqSig))
test('missing pqSig','ML-DSA-65',d=>delete d.pqSig)
test('before issuance','time',undefined,ref.until-1800001)
test('last valid millisecond','match',undefined,ref.until-1)
test('exact expiry','time',undefined,ref.until)
test('unsigned extension','tampered',d=>d.attestation.expiresAt='2099-01-01T00:00:00Z',ref.until+1)
test('oversized reference','window',(_,r)=>r.until++)
test('changed signed time','ES256',d=>d.attestation.attestedAt='2026-09-02T00:00:00Z')
test('changed signed ID','ES256',d=>d.attestation.id='other')
test('changed pass flag','ES256',d=>d.attestation.pass=false)
test('missing classical signature','ES256',d=>delete d.sig)
test('exact issuance','match',undefined,ref.until-1800000)
test('shortened reference expired','time',(_,r)=>r.until=expected.at)
assert.equal(ref.until,Date.parse('2026-09-02T00:19:31.847Z'))
assert.deepEqual(ref, JSON.parse(readFileSync(new URL('./reference.json', import.meta.url),'utf8')))
test('string deadline','window',(_,r)=>r.until=String(r.until))
test('string order timestamp','time',undefined,String(expected.at))
test('missing response signature before expiry','ES256',d=>{delete d.sig;delete d.attestation.expiresAt})

test('extension inside original window','tampered',d=>d.attestation.expiresAt=new Date(ref.until+1).toISOString())
test('missing expiry','invalid expiry',d=>delete d.attestation.expiresAt)
test('invalid date','invalid expiry',d=>d.attestation.expiresAt='2026-02-30T00:00:00Z')
test('shorter expiry invalidates longer reference','window',d=>d.attestation.expiresAt=new Date(expected.at+1000).toISOString())
test('shorter expiry honored','match',(d,r)=>{r.until=expected.at+1000;d.attestation.expiresAt=new Date(r.until).toISOString()})
test('shorter expiry elapsed','time',(d,r)=>{r.until=expected.at-1;d.attestation.expiresAt=new Date(r.until).toISOString()})
// Synthetic policy tests only. These objects do not carry issuer signatures.
for(const [label,results,ms,want] of [
 ['default limit',[{type:'token_balance'}],1800000,1800000],
 ['mixed delegation limit',[{type:'token_balance'},{type:'erc7710_delegation'}],300000,300000],
 ['mixed delegation extension',[{type:'token_balance'},{type:'erc7710_delegation'}],300001,'tampered'],
 ['nested delegation extension',[{evaluatedCondition:{type:'erc7710_delegation'}}],301000,'tampered']
]){
 const outcome=expiry({results,attestedAt:new Date(0).toISOString(),expiresAt:new Date(ms).toISOString()})
 assert.equal(outcome,want)
 console.log(label,'=>',outcome)
}

test('v1 out of scope','key',d=>d.kid='insumer-attest-v1')
test('different reference kid','association',(_,r)=>r.kid='insumer-attest-v1')
test('missing reference kid','association',(_,r)=>delete r.kid)
test('changed pass count','counts',d=>d.attestation.passCount=0)
test('changed fail count','counts',d=>d.attestation.failCount=1)
test('missing pass count','counts',d=>delete d.attestation.passCount)
test('missing fail count','counts',d=>delete d.attestation.failCount)
test('both counts absent','match',d=>{delete d.attestation.passCount;delete d.attestation.failCount})
// Condition edits invalidate the signature too. Exercise Check 2 separately.
const sample=data.attestation.results[0]
for(const [label,change,want] of [
 ['condition key order',r=>r.evaluatedCondition=Object.fromEntries(Object.entries(r.evaluatedCondition).reverse()),true],
 ['second condition changed',r=>r.evaluatedCondition.threshold='2',false],
 ['missing condition',r=>delete r.evaluatedCondition,false],
 ['missing condition hash',r=>delete r.conditionHash,false],
 ['wrong condition hash',r=>r.conditionHash='0x'+'0'.repeat(64),false]
]){
 const r=structuredClone(sample)
 change(r)
 const ok=conditionsOK({results:[sample,r]})
 assert.equal(ok,want,label)
 console.log(label,'=>',ok?'match':'condition hash')
}

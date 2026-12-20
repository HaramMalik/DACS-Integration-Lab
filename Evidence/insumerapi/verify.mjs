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
const binding=JSON.parse(readFileSync(new URL('./binding.json', import.meta.url),'utf8'))
const cutoff=Date.parse('2026-09-01T00:00:00Z')
const published=Date.parse(binding.anchor.blockTimestamp)
assert.equal(binding.classicalKid,ec)
assert.equal(binding.pqKid,pq)
function bindingEra(at) {
 return !Number.isFinite(at)?'unknown':at<published?'before-published-anchor':'at-or-after-published-anchor'
}
function signatureVerdict(d,msg) {
 if(d.kid==='insumer-trust-v2') return 'refuted'
 if(d.kid!==ec) return 'unverifiable' // v1 and unknown schemes are out of scope
 try {
  return typeof d.sig==='string' && verify('sha256',Buffer.from(msg),{key:publicEC,dsaEncoding:'ieee-p1363'},Buffer.from(d.sig,'base64'))?'verified':'refuted'
 } catch { return 'refuted' }
}
function pqVerdict(d,msg) {
 if(!Object.hasOwn(d,'pqSig')) return 'absent'
 if(d.kid==='insumer-trust-v2') return 'refuted'
 if(d.kid!==ec || d.pqKid!==pq) return 'unverifiable'
 try {
  return typeof d.pqSig==='string' && verify(null,Buffer.from('insumer.attestation.pq1\n'+msg),publicPQ,Buffer.from(d.pqSig,'base64'))?'verified':'refuted'
 } catch { return 'refuted' }
}
// Every result's signed block timestamp, falling back to signed issuance time if absent.
function freshness(a,mode,now) {
 const stamps=a.results.map(r=>Date.parse(r.blockTimestamp??a.attestedAt))
 if(!stamps.length || stamps.some(t=>!Number.isFinite(t))) return 'unverifiable'
 if(mode==='historical') return 'no-max-age'
 if(!Number.isSafeInteger(now)) return 'unverifiable'
 if(stamps.some(t=>t>now)) return 'future'
 return stamps.some(t=>now-t>120000)?'stale':'pass'
}
function pqPolicy(verdict,mode,now) {
 if(verdict==='refuted') return false
 // Conservative local policy: present but unverifiable is refused in both modes.
 if(verdict==='unverifiable') return false
 return mode==='historical' || verdict==='verified' || now<cutoff
}
// For historical orders, at is the synthetic order clock. For live checks now
// is independently supplied by the verifier. The replay never uses wall clock.
function inspect(d,r,at,{mode='historical',now=at}={}) {
 assert.ok(mode==='historical'||mode==='live')
 const a=d.attestation,msg=preimage(a),end=expiry(a),start=Date.parse(a.attestedAt)
 const clock=mode==='live'?now:at
 const checks={
  signature:signatureVerdict(d,msg),
  conditionHashes:conditionsOK(a)?'pass':'refuted',
  counts:countsOK(a)?'pass':'refuted',
  freshness:freshness(a,mode,now),
  expiry:typeof end==='string'?end:!Number.isSafeInteger(clock)?'unverifiable':clock<start?'before-issuance':clock>end?'expired':'pass',
  postQuantum:pqVerdict(d,msg)
 }
 const era=bindingEra(start)
 // A historical match without PQ is conditional evidence, not proof of existence at that time.
 const provenance=checks.postQuantum==='verified'?'pq-signature-verified':'external-time-evidence-needed-if-classical-key-compromised'
 let decision='match'
 if(checks.signature!=='verified') decision=checks.signature==='unverifiable'?'key':'ES256'
 else if(!pqPolicy(checks.postQuantum,mode,now)) decision=checks.postQuantum==='unverifiable'?'key':'ML-DSA-65'
 else if(checks.conditionHashes!=='pass') decision='condition hash'
 else if(checks.counts!=='pass') decision='counts'
 else if(typeof end==='string') decision=end
 else if(mode==='live'&&checks.freshness!=='pass') decision='freshness'
 else if(mode==='historical'&&checks.freshness==='unverifiable') decision='freshness'
 else if(!a.pass || a.results.length!==1 || a.results[0].type!=='token_balance') decision='scope'
 else if(r.kid!==d.kid||r.order!==expected.order||a.id!==expected.id||r.id!==a.id||r.digest!==digest(a)) decision='association'
 else if(!Number.isSafeInteger(r.until)||!(r.until>start && r.until<=end)) decision='window'
 else if(!Number.isSafeInteger(clock)||!(clock>=start && clock<r.until)) decision='time'
 return {decision,checks,bindingEra:era,provenance}
}
const flip=s=>{const b=Buffer.from(s,'base64');b[0]^=1;return b.toString('base64')}
function test(label,want,edit=()=>{},at=expected.at,options={},expectedChecks={}){
 const d=structuredClone(data),r={...ref};edit(d,r)
 const result=inspect(d,r,at,options)
 assert.equal(result.decision,want,label)
 for(const [k,v] of Object.entries(expectedChecks)) assert.equal(result.checks[k],v,label+': '+k)
 console.log(label,'=>',JSON.stringify(result))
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
test('missing pqSig','match',d=>delete d.pqSig,expected.at,{}, {postQuantum:'absent'})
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

// Mode and independent-verdict regression cases on the same public fixture.
const live={mode:'live',now:expected.at}
test('historical no PQ fields','match',d=>{delete d.pqSig;delete d.pqKid},expected.at,{}, {postQuantum:'absent',freshness:'no-max-age'})
test('historical present PQ missing kid','key',d=>delete d.pqKid,expected.at,{}, {postQuantum:'unverifiable'})
test('historical other-artifact pqKid','key',d=>d.pqKid='insumer-trust-pq1',expected.at,{}, {postQuantum:'unverifiable'})
test('historical other-artifact classical kid','ES256',d=>d.kid='insumer-trust-v2',expected.at,{}, {signature:'refuted',postQuantum:'refuted'})
test('historical unknown classical kid, absent PQ','key',d=>{d.kid='unknown';delete d.pqSig},expected.at,{}, {signature:'unverifiable',conditionHashes:'pass',counts:'pass',freshness:'no-max-age',expiry:'pass',postQuantum:'absent'})
test('historical unknown classical kid, present PQ','key',d=>{d.kid='unknown';d.attestation.passCount=9;d.attestation.results[0].conditionHash='bad'},expected.at,{}, {signature:'unverifiable',conditionHashes:'refuted',counts:'refuted',freshness:'no-max-age',expiry:'pass',postQuantum:'unverifiable'})
test('historical multiple failures','ES256',d=>{d.sig=flip(d.sig);d.pqSig=flip(d.pqSig);d.attestation.failCount=9;delete d.attestation.expiresAt;d.attestation.results[0].conditionHash='bad'},expected.at,{}, {signature:'refuted',conditionHashes:'refuted',counts:'refuted',freshness:'no-max-age',expiry:'invalid expiry',postQuantum:'refuted'})
test('historical PQ signature independent of classical signature','ES256',d=>d.sig=flip(d.sig),expected.at,{}, {signature:'refuted',postQuantum:'verified'})
test('historical empty transmitted PQ signature','ML-DSA-65',d=>d.pqSig='',expected.at,{}, {postQuantum:'refuted'})
test('live verified PQ','match',undefined,expected.at,live,{signature:'verified',conditionHashes:'pass',counts:'pass',freshness:'pass',expiry:'pass',postQuantum:'verified'})
test('live absent PQ after cutoff','ML-DSA-65',d=>{delete d.pqKid;delete d.pqSig},expected.at,live,{postQuantum:'absent'})
test('live unverifiable PQ after cutoff','key',d=>delete d.pqKid,expected.at,live,{postQuantum:'unverifiable'})
test('live refuted PQ','ML-DSA-65',d=>d.pqSig=flip(d.pqSig),expected.at,live,{postQuantum:'refuted'})
test('live stale block despite valid signatures','freshness',undefined,expected.at,{mode:'live',now:Date.parse(data.attestation.results[0].blockTimestamp)+120001},{freshness:'stale',signature:'verified',postQuantum:'verified'})
test('live exact freshness boundary','match',undefined,expected.at,{mode:'live',now:Date.parse(data.attestation.results[0].blockTimestamp)+120000},{freshness:'pass'})
test('live expired fixture at verifier time','freshness',undefined,expected.at,{mode:'live',now:ref.until+1},{freshness:'stale',expiry:'expired'})
test('historical order remains historical when reviewed later','match',undefined,expected.at,{mode:'historical',now:ref.until+9999999},{freshness:'no-max-age',expiry:'pass'})
test('live cutoff uses verifier clock rather than order timestamp','ML-DSA-65',d=>delete d.pqSig,cutoff-1,{mode:'live',now:expected.at},{postQuantum:'absent',freshness:'pass'})
// Synthetic policy boundaries: not issuer-signed artifacts or network evidence.
for(const [label,actual,want] of [
 ['PQ policy before cutoff',pqPolicy('absent','live',cutoff-1),true],
 ['PQ policy at cutoff',pqPolicy('absent','live',cutoff),false],
 ['PQ policy after cutoff',pqPolicy('absent','live',cutoff+1),false],
 ['historical absent PQ policy',pqPolicy('absent','historical',cutoff+1),true],
 ['historical refuted PQ policy',pqPolicy('refuted','historical',cutoff-1),false],
 ['binding before anchor',bindingEra(published-1),'before-published-anchor'],
 ['binding exactly at anchor',bindingEra(published),'at-or-after-published-anchor'],
 ['binding after anchor',bindingEra(published+1),'at-or-after-published-anchor'],
 ['binding issuedAt is not anchor',bindingEra(Date.parse(binding.issuedAt)),'before-published-anchor'],
 ['freshness fallback to issuance',freshness({attestedAt:new Date(1000).toISOString(),results:[{}]},'live',121000),'pass'],
 ['freshness fallback stale',freshness({attestedAt:new Date(1000).toISOString(),results:[{}]},'live',121001),'stale'],
 ['freshness future block',freshness({results:[{blockTimestamp:new Date(1001).toISOString()}]},'live',1000),'future'],
 ['freshness malformed block',freshness({results:[{blockTimestamp:'invalid'}]},'live',1000),'unverifiable']
]){
 assert.equal(actual,want,label)
 console.log(label,'=>',actual)
}

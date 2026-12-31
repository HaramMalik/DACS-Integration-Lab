// DACS Integration Lab. Offline comparison for these pinned fixtures only.
// node compare-binding.mjs /path/to/verdict-record-test-vectors
import assert from 'node:assert/strict'
import {createHash, verify} from 'node:crypto'
import {readFileSync, readdirSync} from 'node:fs'
import {join} from 'node:path'
import {isDeepStrictEqual} from 'node:util'
const sha = b => createHash('sha256').update(b).digest('hex')
const flat = o => JSON.stringify(o, Object.keys(o).sort())
const lab = readFileSync(new URL('./verdict-retry.md', import.meta.url))
const root = join(process.argv[2], 'examples/payment-binding-01/cases')
const raw = readdirSync(root).filter(f=>f.endsWith('.json')).sort().map(f=>readFileSync(join(root,f)))
assert.equal(raw.length,9)
assert.equal(sha([lab,...raw].map(b=>sha(b)+'\n').join('')),
  '5e5b697ea263bcc88c2ce3e37f01b299757d1dcd054207f15d52a85004b0c509','Use the pinned files with LF endings')
const {keys,tests} = JSON.parse(lab.toString().split('```json\n')[1].split('\n')[0])
assert.equal(tests.length,6)
function valid(r,role){
  const key = {kty:'OKP',crv:'Ed25519',x:Buffer.from(keys[role],'base64').toString('base64url')}
  return r.data.casebook==='verdict-retry' && r.data.role===role &&
    verify(null, Buffer.from(JSON.stringify(r.data)), {key,format:'jwk'}, Buffer.from(r.signature,'base64'))
}
function classify({left,right}){
  if(!valid(left,'left') || (right && !valid(right,'right'))) return 'INVALID_SIGNATURE'
  if(!right) return 'UNRESOLVED'
  const a=left.data, b=right.data
  if(a.id!==b.id || a.realm!==b.realm) return 'OTHER_CHALLENGE'
  if(sha(flat(a.request))!==b.request_sha256) return 'OTHER_REQUEST'
  return a.used ? 'REPLAY' : 'BOUND'
}
for(const t of tests){
  const result=classify(t)
  assert.equal(result,t.expected,t.label)
  assert.equal(result,t.observed,t.label)
  console.log(t.label,result)
}
// Scope limited to the published flat ASCII request objects. No release or settlement decision.
function item5({challenge:c,record_b64}){
  const bytes=Buffer.from(c.request,'base64url')
  if(bytes.toString('base64url')!==c.request) return false
  if(!bytes.equals(Buffer.from(flat(JSON.parse(bytes))))) return false
  const record=JSON.parse(Buffer.from(record_b64,'base64'))
  return record.v==='verdict-record/2' && isDeepStrictEqual(record.body?.payment_challenge,
    {id:c.id,realm:c.realm,request_sha256:sha(bytes)})
}
for(const b of raw){
  const v=JSON.parse(b), holds=item5(v)
  assert.equal(holds,v.name==='b01-same-request',v.name)
  console.log(v.name,holds?'holds':'does not hold')
}
console.log('6 Lab results reproduced. 9 item 5 results match the recorded upstream run.')

# Can a released verdict be used for this order?

**DACS Integration Lab · Independent study · 31 December 2026**

The upstream checker returned **released** for all nine sample records. Only **b01** matched its challenge under section 3.8, item 5. The DACS Integration Lab runner reproduced those nine decisions and all six outcomes in our separate signed study.

**For a payment team.** A retry can carry the same challenge ID, realm and amount while the order changes. The Lab's second case keeps units at 10 and switches from order A to B. The digest mismatch catches the change. In contrast, a matching request that was already used raises a separate replay question. Keep release, request matching and prior use as separate findings.

## Six signed Lab cases

[Inputs, disposable public keys and original results](verdict-retry.md) · [Offline comparison runner](#offline-comparison-runner)

| Signed scenario | Expected | Recomputed |
|---|---|---|
| Same challenge and unused request | BOUND | BOUND |
| Same amount, different order | OTHER_REQUEST | OTHER_REQUEST |
| Different realm | OTHER_CHALLENGE | OTHER_CHALLENGE |
| Already consumed | REPLAY | REPLAY |
| Missing second record | UNRESOLVED | UNRESOLVED |
| Edited after signing | INVALID_SIGNATURE | INVALID_SIGNATURE |

Both signing roles were operated by the Lab. The runner verifies the supplied signatures, including the deliberately invalid one. The consumed flag is a synthetic snapshot. These simplified records do not implement the upstream wire format.

## Nine published challenge and verdict pairs

[Upstream fixtures and checker](https://github.com/diggertydog/verdict-record-test-vectors/tree/901bb14508fe1b61c09d5170b366b6d4647a2b2f/examples/payment-binding-01) · [Payment verdict intent draft, revision 01](https://datatracker.ietf.org/doc/html/draft-wright-payment-verdict-intent-01#section-3.7)

| Pair | Test condition | Upstream item 5 | Lab item 5 |
|---|---|---|---|
| b01 | Matching request | Holds | Holds |
| b02 | Different amount in the referenced request | Fails | Fails |
| b03 | Missing request digest | Fails | Fails |
| b04 | Uppercase digest | Fails | Fails |
| b05 | Extra binding field | Fails | Fails |
| b06 | Different challenge ID | Fails | Fails |
| b07 | Missing payment_challenge | Fails | Fails |
| b08 | Earlier verdict record version | Fails | Fails |
| b09 | Noncanonical request bytes | Fails | Fails |

The common finding is that ID and realm alone cannot establish a match. Upstream b02 changes the amount. Our second case shows why adding the amount to that comparison still leaves a gap. The upstream checker evaluates release separately. The Lab independently recomputes only item 5 for these nine flat requests. The upstream cases do not test our replay flag, missing record or signature mutation.

## Reproduce offline after checkout

Use Python 3 and Node.js 24. From a clean directory, clone the two public repositories with LF line endings.

```sh
git clone -c core.autocrlf=false https://github.com/HaramMalik/DACS-Integration-Lab.git lab
git -C lab checkout --detach c6b8e8dd6af0cdc661ed40fac1a2f8d7c2008ff7
git clone -c core.autocrlf=false https://github.com/diggertydog/verdict-record-test-vectors.git vectors
git -C vectors checkout --detach 901bb14508fe1b61c09d5170b366b6d4647a2b2f
python3 vectors/examples/payment-binding-01/check.py
```

The Python checker prints nine release and binding decisions. The runner below checks the input file hashes, recomputes six Lab results and compares nine binding decisions with the recorded upstream outcomes. Compare both outputs by case ID. No credentials or live payment calls are needed.

## Where Demos Network could help

For teams integrating payment verification, a proposed Demos Network role is to connect the original request, the verdict and the application's final action in a reviewable DACS evidence record. A team could start with one sanitized retry and check whether an independent reviewer can distinguish a changed order from a repeated submission.

This study covers synthetic inputs only. It establishes no production integration, settlement, certification, endorsement or partnership. Sencor remains neutral between payment systems.

## Offline comparison runner

Run this block in Bash from the same parent directory. It reads the pinned fixtures without writing any files.

```sh
node --input-type=module <<'NODE'
// DACS Integration Lab. Offline comparison for these pinned fixtures only.
// Run from the directory containing lab and vectors.
import assert from 'node:assert/strict'
import {createHash, verify} from 'node:crypto'
import {readFileSync, readdirSync} from 'node:fs'
import {join} from 'node:path'
import {isDeepStrictEqual} from 'node:util'
const sha = b => createHash('sha256').update(b).digest('hex')
const flat = o => JSON.stringify(o, Object.keys(o).sort())
const lab = readFileSync('lab/Evidence/decision-checks/verdict-retry.md')
const root = join('vectors', 'examples/payment-binding-01/cases')
const raw = readdirSync(root).filter(f=>f.endsWith('.json')).sort().map(f=>readFileSync(join(root,f)))
assert.equal(raw.length,9)
assert.equal(sha([lab,...raw].map(b=>sha(b)+'\n').join('')),
  '5e5b697ea263bcc88c2ce3e37f01b299757d1dcd054207f15d52a85004b0c509','Use the pinned files with LF endings')
const {keys,tests} = JSON.parse(lab.toString().split('`'.repeat(3)+'json\n')[1].split('\n')[0])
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
NODE
```

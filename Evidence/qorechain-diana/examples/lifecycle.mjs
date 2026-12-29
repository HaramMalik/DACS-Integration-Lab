// Narrow replay of the pinned DACS lifecycle fixture. No external dependencies.
import {createHash, createPublicKey, verify} from 'node:crypto'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const raw = readFileSync(new URL('../fixtures/lifecycle.json', import.meta.url))
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
assert.equal(sha(raw), '7a1df1a7cb369cd5b1ea87fb56503b52032b1626f281e2fb5af22062101b6a7c', 'Unexpected fixture revision')
const source = JSON.parse(raw)
const stages = [
  ['Listing', 'listing', 1],
  ['CompositeVerificationRecord', 'composite', 1],
  ['AgreementDocument', 'agreement', 2],
  ['SettlementEvidence', 'evidence', 1],
  ['AttestationBundle', 'bundle', 2],
]

// The fixture contains only safe integers, strings, booleans, null, arrays and objects.
function canonical(x) {
  if (Array.isArray(x)) return '[' + x.map(canonical).join(',') + ']'
  if (x && typeof x === 'object')
    return '{' + Object.keys(x).sort().map(k => JSON.stringify(k) + ':' + canonical(x[k])).join(',') + '}'
  if (typeof x === 'number') assert(Number.isSafeInteger(x))
  return JSON.stringify(x)
}

function replay(rows, log = false) {
  assert.equal(rows.length, stages.length, 'stage count')
  const listingHash = sha(canonical(rows[0].artifact))
  for (const [i, row] of rows.entries()) {
    const [kind, domain, count] = stages[i]
    assert.equal(row.stage, 'DACS-' + (i+1), 'stage order')
    assert.equal(row.kind, kind, 'artifact kind')
    assert.equal(row.domainSeparator, 'dacs-' + domain + ':v1:', 'domain mismatch')
    const a = row.artifact
    assert.equal(row.contentHash, 'sha256:' + sha(canonical(a)), 'content hash mismatch')
    if (i > 0) assert.equal(a.jobId, rows[1].artifact.jobId, 'session mismatch')
    if (i === 2 || i === 4) assert.equal(a.listingRef.contentHash, listingHash, 'listing reference')
    const unsigned = {...a}
    const signatures = count === 1 ? [a.signature] : a.signatures
    delete unsigned[count === 1 ? 'signature' : 'signatures']
    if (i === 4) delete unsigned.anchoredByRole // DACS-5 §10.4.1
    const message = Buffer.from(row.domainSeparator + sha(canonical(unsigned)))
    assert.equal(signatures.length, count, 'signature count')
    const seen = new Set()
    for (const s of signatures) {
      const id = count === 1 ? s.signer : s.party
      assert.equal(s.algorithm, 'ed25519')
      assert.match(id, /^cci:[a-f0-9]{64}$/)
      assert(!seen.has(id), 'duplicate signer')
      seen.add(id)
      const x = Buffer.from(id.slice(4), 'hex').toString('base64url')
      const key = createPublicKey({key: {kty:'OKP', crv:'Ed25519', x}, format:'jwk'})
      // The legacy fixture uses padded Base64. This is not a SIG-6 wire check.
      const signature = Buffer.from(s.value, 'base64')
      assert.equal(signature.toString('base64'), s.value)
      assert(verify(null, message, key, signature), 'signature mismatch')
    }
    if (log) console.log(row.stage, kind, 'hash OK | Ed25519 signatures:', count)
  }
}
replay(source.artifacts, true)
function reject(label, edit, reason) {
  const rows = structuredClone(source.artifacts)
  edit(rows)
  assert.throws(() => replay(rows), reason)
  console.log('Rejected:', label)
}
reject('missing stage', r => r.pop(), /stage count/)
reject('reordered stages', r => r.reverse(), /stage order/)
reject('wrong signing domain', r => r[0].domainSeparator = r[1].domainSeparator, /domain mismatch/)
reject('modified payment amount', r => r[3].artifact.paymentAmount.amount = '9', /content hash mismatch/)
reject('modified bundle with recalculated hash', r => {
  r[4].artifact.outcome = 'other'
  r[4].contentHash = 'sha256:' + sha(canonical(r[4].artifact))
}, /signature mismatch/)
reject('same signer repeated', r => {
  r[2].artifact.signatures[1] = r[2].artifact.signatures[0]
  r[2].contentHash = 'sha256:' + sha(canonical(r[2].artifact))
}, /duplicate signer/)

// Run with Node 24 from a checkout. No vendor calls or persisted private keys.
import assert from 'node:assert/strict'
import {generateKeyPairSync, sign, verify} from 'node:crypto'
import {readFileSync} from 'node:fs'
import '../lifecycle.mjs' // verifies the pinned fixture, including the DACS-3 agreement

const {artifacts} = JSON.parse(readFileSync(new URL('../../fixtures/lifecycle.json', import.meta.url)))
const agreement = artifacts[2]
const anchor = {jobId: agreement.artifact.jobId, agreementHash: agreement.contentHash}
const {privateKey, publicKey} = generateKeyPairSync('ed25519')
const bytes = record => Buffer.from('lab/provider-review/v1\n' + JSON.stringify(record))
const stamp = record => sign(null, bytes(record), privateKey)
const copy = structuredClone

// Each adapter receives selected fields only. Inputs below are invented.
const shippo = {
  intent: {carrier:'usps', number:'TEST-01', shipment:'parcel-A'},
  observation: {mapping:{transaction:'tx1', shipment:'parcel-A'},
    event:{event:'track_updated', data:{carrier:'usps', tracking_number:'TEST-01',
      transaction:'tx1', tracking_status:{object_id:'update1', status:'DELIVERED'}}}},
  matches(i, {mapping:m, event:e}) {
    const d = e.data
    return e.event === 'track_updated' && d.carrier === i.carrier &&
      d.tracking_number === i.number && !!d.transaction && d.transaction === m.transaction &&
      !!m.shipment && m.shipment === i.shipment && !!d.tracking_status?.object_id &&
      d.tracking_status.status === 'DELIVERED'
  },
  mismatch: o => o.event.data.carrier = 'ups',
  missing: o => delete o.event.data.transaction,
  failure: o => o.event.data.tracking_status.status = 'TRANSIT',
  rewrite: (i,o) => i.shipment = o.mapping.shipment = 'parcel-B',
  extra: o => o.mapping.transaction = 'tx2'
}

const reloadly = {
  intent:{reference:'order-A', recipient:'000000001'},
  observation:{rows:[{customIdentifier:'order-A', recipientPhone:'000000001', transactionId:42}],
    status:{status:'SUCCESSFUL', transaction:{transactionId:42, customIdentifier:'order-A',
      recipientPhone:'000000001', status:'SUCCESSFUL'}}},
  matches(i, {rows,status}) {
    if (rows.length !== 1) return false
    const r = rows[0], t = status.transaction
    return Number.isSafeInteger(r.transactionId) && r.transactionId > 0 &&
      t?.transactionId === r.transactionId && [r,t].every(x =>
        x.customIdentifier === i.reference && x.recipientPhone === i.recipient) &&
      status.status === 'SUCCESSFUL' && t.status === 'SUCCESSFUL'
  },
  mismatch: o => o.status.transaction.recipientPhone = '000000002',
  missing: o => o.rows = [],
  failure: o => o.status.status = 'PENDING',
  rewrite: (i,o) => i.recipient = o.rows[0].recipientPhone = o.status.transaction.recipientPhone = '000000002',
  extra: o => o.rows.push({...o.rows[0], transactionId:43})
}

const elevenlabs = {
  intent:{request:'r1', tool:'lookup', server:'srvA'},
  observation:{call:{request_id:'r1', tool_name:'lookup',
    tool_details:{type:'mcp',mcp_server_id:'srvA'}},
    result:{request_id:'r1',tool_name:'lookup',tool_has_been_called:true,
      is_error:false,tool_id:'mcp:srvA:lookup'}},
  matches(i, {call:c,result:r}) {
    return [c,r].every(x => x.request_id === i.request && x.tool_name === i.tool) &&
      c.tool_details?.type === 'mcp' && !!i.server && c.tool_details.mcp_server_id === i.server &&
      r.tool_has_been_called === true && r.is_error === false &&
      [r.tool_id,c.tool_id].every(id => id == null || id === 'mcp:'+i.server+':'+i.tool)
  },
  mismatch: o => o.call.tool_details.mcp_server_id = 'srvB',
  missing: o => delete o.call.tool_details.mcp_server_id,
  failure: o => o.result.is_error = true,
  rewrite: (i,o) => {
    i.server = o.call.tool_details.mcp_server_id = 'srvB'
    o.result.tool_id = 'mcp:srvB:lookup'
  },
  extra: o => o.result.request_id = 'r2'
}

for (const [provider,p] of Object.entries({shippo,reloadly,elevenlabs})) {
  const original = {...anchor, provider, intent:p.intent, observation:p.observation}
  const signature = stamp(original)
  function check(label, record, sig, expected) {
    const aligned = p.matches(record.intent,record.observation)
    const bound = aligned && record.jobId === anchor.jobId &&
      record.agreementHash === anchor.agreementHash && record.provider === provider &&
      verify(null, bytes(record), publicKey, sig)
    assert.deepEqual([aligned,bound],expected,provider+' '+label)
    console.log(provider,label,'fields='+aligned,'signedReview='+bound)
  }
  check('unchanged',original,signature,[true,true])
  for (const key of ['mismatch','missing','failure','extra']) {
    const changed = copy(original)
    p[key](changed.observation)
    // A valid signature must not override bad or insufficient provider evidence.
    check(key,changed,stamp(changed),[false,false])
  }
  const changed = copy(original)
  p.rewrite(changed.intent,changed.observation)
  check('edited-after-export',changed,signature,[true,false])
  check('edited-before-signing',changed,stamp(changed),[true,true])
  const other = {...original, jobId:'unrelated-job'}
  check('different-job',other,stamp(other),[true,false])
  check('wrong-signer',original,sign(null,bytes(original),generateKeyPairSync('ed25519').privateKey),[true,false])
}
const legacy = copy(elevenlabs.observation)
delete legacy.result.tool_id
assert.equal(elevenlabs.matches(elevenlabs.intent,legacy),true)
legacy.call.tool_details = {type:'mcp', service_id:'srvA'}
assert.equal(elevenlabs.matches(elevenlabs.intent,legacy),false)
console.log('Legacy result accepted with call server ID. Service ID alone insufficient.')

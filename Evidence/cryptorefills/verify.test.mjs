import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generateKeyPairSync,sign} from 'node:crypto';
import {deriveNonce,binding,retryPolicy,digest,verifyReceipt} from './verify.mjs';

const vectors = JSON.parse(readFileSync(new URL('./sb3-vectors.json', import.meta.url)));
for (const v of vectors.vectors) test('upstream SB-3: '+v.name,()=>{
  if (v.op === 'derive') return assert.throws(()=>deriveNonce(v.jobId,v.phaseIndex),/malformed-input/);
  if (v.expectedNonce) assert.equal(deriveNonce(v.jobId,v.phaseIndex),v.expectedNonce);
  if(v.op === 'retry') {
    assert.equal(retryPolicy(v.priorAuthorization),v.want.action);
    assert.equal(v.want.mustGenerateFreshNonce,false);
  } else assert.equal(binding(v.jobId,v.phaseIndex,v.presentedNonce),v.want.binding);
});

const keys = generateKeyPairSync('ec',{namedCurve:'prime256v1'});
const stranger = generateKeyPairSync('ec',{namedCurve:'prime256v1'});
const publicPem = keys.publicKey.export({type:'spki',format:'pem'});
const keyring = {'lab-2026':publicPem};
const b64 = o=>Buffer.from(JSON.stringify(o)).toString('base64url');
function issue(p, signer=keys.privateKey, header={alg:'ES256',typ:'receipt+jws',kid:'lab-2026'}) {
  const bytes = b64(header)+'.'+b64(p);
  return bytes+'.'+sign('sha256',Buffer.from(bytes),{key:signer,dsaEncoding:'ieee-p1363'}).toString('base64url');
}
function setup(type='gift_card_code',status='code_revealed') {
  const settlement = {chainId:84532, assetContract:'0x'+'11'.repeat(20),decimals:6,
    unitsMinor:'50075000',payerAddress:'0x'+'22'.repeat(20),recipientAddress:'0x'+'33'.repeat(20),
    txHash:'0x'+'44'.repeat(32),logIndex:0,blockHash:'0x'+'55'.repeat(32)};
  const p = {version:'lab-receipt/1',merchantId:'synthetic-merchant',orderId:'fixture-order-1',
    jobId:'01ARZ3NDEKTSV4RRFFQ69G5FAV',phaseIndex:3,intentHash:digest('synthetic-intent'),
    cartHash:digest('synthetic-cart'),settlement,delivery:{type,status,contentHash:digest('not-a-real-delivery-artifact')}};
  return {p, trustedOrder:structuredClone(p),ledger:{...settlement,status:'confirmed',authorizationNonce:deriveNonce(p.jobId,p.phaseIndex)},seen:new Map()};
}
function check(f, expectedStatus, reason, jws=issue(f.p)) {
  assert.deepEqual(verifyReceipt({...f,keyring,jws}),{status:expectedStatus,reason});
}
for (const [type,status] of [['gift_card_code','code_revealed'],['esim_lpa','profile_generated'],['mobile_topup_confirmation','carrier_acknowledged']])
  test('valid synthetic '+type,()=>check(setup(type,status),'verified','fixture-consistent'));
test('tampered payload without resigning',()=>{ const f=setup(); const [h,,s]=issue(f.p).split('.');f.p.orderId='other';check(f,'rejected','bad-signature',h+'.'+b64(f.p)+'.'+s); });
test('untrusted signing key',()=>{let f=setup();check(f,'rejected','bad-signature',issue(f.p,stranger.privateKey));});
test('unknown kid',()=>{let f=setup();check(f,'rejected','untrusted-header',issue(f.p,keys.privateKey,{alg:'ES256',typ:'receipt+jws',kid:'unknown'}));});
test('mock signature is not a real JWS',()=>check(setup(),'rejected','invalid-jws','0xMOCKSIG_receipt_123'));
for(const [name, mutate] of [
 ['wrong order',f=>f.p.orderId='other'],
 ['wrong intent',f=>f.p.intentHash=digest('wrong')],
 ['wrong cart',f=>f.p.cartHash=digest('wrong')],
 ['wrong chain',f=>f.p.settlement.chainId=1],
 ['wrong asset',f=>f.p.settlement.assetContract='0x'+'aa'.repeat(20)],
 ['wrong amount',f=>f.p.settlement.unitsMinor='50075001'],
 ['wrong recipient',f=>f.p.settlement.recipientAddress='0x'+'aa'.repeat(20)],
 ['wrong payer',f=>f.p.settlement.payerAddress='0x'+'aa'.repeat(20)],
 ['wrong decimals',f=>f.p.settlement.decimals=18]]) test(name,()=>{let f=setup();mutate(f);check(f,'rejected','order-binding');});
test('changed signed delivery digest',()=>{let f=setup();f.p.delivery.contentHash=digest('substitute');check(f,'rejected','delivery-binding');});
test('generated eSIM not activation',()=>{let f=setup('esim_lpa','active');check(f,'rejected','delivery-binding');});
test('revealed gift card not consumption',()=>{let f=setup('gift_card_code','consumed');check(f,'rejected','delivery-binding');});
test('pending ledger indeterminate',()=>{let f=setup();f.ledger.status='pending';check(f,'indeterminate','settlement-not-confirmed');});
test('missing ledger indeterminate',()=>{let f=setup();f.ledger=null;check(f,'indeterminate','settlement-not-confirmed');});
for (const status of ['orphaned','compensated']) test(status+' settlement invalidates current verdict',()=>{let f=setup();check(f,'verified','fixture-consistent');f.ledger.status=status;check(f,'rejected','settlement-reversed');});
test('wrong log index',()=>{let f=setup();f.ledger.logIndex=1;check(f,'rejected','ledger-mismatch');});
test('wrong block hash',()=>{let f=setup();f.ledger.blockHash='0x'+'66'.repeat(32);check(f,'rejected','ledger-mismatch');});
test('random nonce rejected',()=>{let f=setup();f.ledger.authorizationNonce='0x'+'00'.repeat(32);check(f,'rejected','nonce-present-and-mismatches');});
test('absent nonce is not full verification',()=>{let f=setup();delete f.ledger.authorizationNonce;check(f,'indeterminate','nonce-not-established');});
test('same event same session is idempotent',()=>{let f=setup();check(f,'verified','fixture-consistent');check(f,'verified','idempotent-replay');});
test('same event different session not credited twice',()=>{let f=setup();check(f,'verified','fixture-consistent');f.p.jobId=f.trustedOrder.jobId='different-session';f.ledger.authorizationNonce=deriveNonce(f.p.jobId,f.p.phaseIndex);check(f,'rejected','event-reused');});
test('unproven retry refuses',()=>assert.equal(retryPolicy(null),'refuse'));
test('unused authorization preserves same nonce',()=>assert.equal(retryPolicy({state:'unused'}),'submit-same-nonce'));

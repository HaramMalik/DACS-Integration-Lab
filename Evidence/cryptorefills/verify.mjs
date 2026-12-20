import { createHash, createPublicKey, verify } from 'node:crypto';

export const digest = bytes => createHash('sha256').update(bytes).digest('hex');
export function deriveNonce(jobId, phaseIndex) {
  if (typeof jobId !== 'string' || !jobId || !Number.isSafeInteger(phaseIndex) || phaseIndex < 0)
    throw new Error('malformed-input');
  return '0x' + digest('dacs-sb3:v1:' + jobId.normalize('NFC') + ':' + phaseIndex);
}
export function binding(jobId, phaseIndex, presentedNonce) {
  if (presentedNonce == null) return 'unverifiable';
  if (typeof presentedNonce !== 'string' || !/^0x[0-9a-f]{64}$/.test(presentedNonce)) return 'malformed';
  return presentedNonce === deriveNonce(jobId, phaseIndex) ? 'present-and-matches' : 'present-and-mismatches';
}
// Pure policy function; state/transfer evidence must be supplied by an independently trusted adapter.
export function retryPolicy(prior) {
  if (prior?.state === 'unused') return 'submit-same-nonce';
  if (prior?.state === 'used' && prior.sameTransferParameters === true &&
      typeof prior.settlementTxId === 'string' && prior.settlementTxId) return 'resume-existing';
  return 'refuse';
}

const decode = s => {
  if (!/^[A-Za-z0-9_-]+$/.test(s)) throw Error('encoding');
  const b = Buffer.from(s, 'base64url');
  if (b.toString('base64url') !== s) throw Error('encoding');
  return b;
};
const verdict = (status, reason) => ({status, reason});
const isHex64 = s => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s);
const isTx = s => typeof s === 'string' && /^0x[a-f0-9]{64}$/.test(s);
const isAddr = s => typeof s === 'string' && /^0x[a-f0-9]{40}$/.test(s);
const isAmount = s => typeof s === 'string' && /^[1-9][0-9]*$/.test(s);
const acceptableDelivery = {
  gift_card_code: 'code_revealed',
  esim_lpa: 'profile_generated',
  mobile_topup_confirmation: 'carrier_acknowledged'
};
const paymentFields = ['chainId','assetContract','decimals','unitsMinor','payerAddress','recipientAddress','txHash','logIndex','blockHash'];
const matchFields = (x,y,keys) => keys.every(k => x?.[k] === y?.[k]);

/**
 * Lab receipt profile, not a merchant production schema nor DACS AttestationBundle.
 * trustedOrder, ledger and keyring are caller-provided independently obtained fixture inputs.
 * No RPC, payment submission, key discovery, anchoring or entitlement opening occurs.
 */
export function verifyReceipt({jws, keyring, trustedOrder, ledger, seen = new Map()}) {
  let p;
  try {
    if (typeof jws !== 'string' || jws.length > 65536) return verdict('rejected','invalid-jws');
    const parts = jws.split('.');
    if (parts.length !== 3) return verdict('rejected','invalid-jws');
    const [h,b,s] = parts;
    const header = JSON.parse(decode(h).toString('utf8'));
    if (header.alg !== 'ES256' || header.typ !== 'receipt+jws' ||
        typeof header.kid !== 'string' || !Object.hasOwn(keyring,header.kid) ||
        Object.keys(header).some(k=>!['alg','typ','kid'].includes(k))) return verdict('rejected','untrusted-header');
    const key = createPublicKey(keyring[header.kid]);
    const signature = decode(s);
    if (key.asymmetricKeyType !== 'ec' || key.asymmetricKeyDetails.namedCurve !== 'prime256v1' ||
        signature.length !== 64 || !verify('sha256',Buffer.from(h+'.'+b),{key,dsaEncoding:'ieee-p1363'},signature))
      return verdict('rejected','bad-signature');
    p = JSON.parse(decode(b).toString('utf8'));
  } catch { return verdict('rejected','malformed-receipt'); }
  const t = trustedOrder, a = p?.settlement, d = p?.delivery;
  if (p?.version !== 'lab-receipt/1' || !t || !a || !d ||
      !isHex64(p.intentHash) || !isHex64(p.cartHash) || !isHex64(d.contentHash) ||
      !isTx(a.txHash) || !isTx(a.blockHash) || !isAddr(a.assetContract) ||
      !isAddr(a.payerAddress) || !isAddr(a.recipientAddress) || !isAmount(a.unitsMinor) ||
      !Number.isSafeInteger(a.chainId) || a.chainId <= 0 ||
      !Number.isSafeInteger(a.logIndex) || a.logIndex < 0 ||
      !Number.isSafeInteger(a.decimals) || a.decimals < 0 || a.decimals > 255 ||
      typeof p.jobId !== 'string' || !p.jobId || !Number.isSafeInteger(p.phaseIndex) || p.phaseIndex < 0)
    return verdict('rejected','schema');
  if (!matchFields(p,t,['orderId','merchantId','jobId','phaseIndex','intentHash','cartHash']) ||
      !matchFields(a,t.settlement,['chainId','assetContract','decimals','unitsMinor','payerAddress','recipientAddress']))
    return verdict('rejected','order-binding');
  if (!matchFields(d,t.delivery,['type','contentHash']) ||
      !Object.hasOwn(acceptableDelivery,d.type) || acceptableDelivery[d.type] !== d.status)
    return verdict('rejected','delivery-binding');
  if (!ledger || ledger.status === 'pending') return verdict('indeterminate','settlement-not-confirmed');
  if (['orphaned','compensated'].includes(ledger.status)) return verdict('rejected','settlement-reversed');
  if (ledger.status !== 'confirmed' || !matchFields(a,ledger,paymentFields))
    return verdict('rejected','ledger-mismatch');
  const bound = binding(p.jobId,p.phaseIndex,ledger.authorizationNonce);
  if (bound === 'unverifiable') return verdict('indeterminate','nonce-not-established');
  if (bound !== 'present-and-matches') return verdict('rejected','nonce-'+bound);
  // One trusted event per session/phase within this in-memory set; not a global SB-2 index.
  const event = JSON.stringify([a.chainId,a.txHash,a.logIndex]);
  const session = JSON.stringify([p.jobId,p.phaseIndex]);
  const prior = seen.get(event);
  if (prior && prior !== session) return verdict('rejected','event-reused');
  if (prior === session) return verdict('verified','idempotent-replay');
  seen.set(event,session);
  return verdict('verified','fixture-consistent');
}

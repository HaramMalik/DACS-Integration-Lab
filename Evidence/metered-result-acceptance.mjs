// Run: node Evidence/metered-result-acceptance.mjs
// Offline DACS Lab illustration. All data, identities, and receipts are synthetic.
// It neither validates a provider's records nor verifies an on-chain payment.
import { createHash, generateKeyPairSync, sign, verify } from 'node:crypto';
import assert from 'node:assert/strict';

const { publicKey, privateKey } = generateKeyPairSync('ed25519');
const other = generateKeyPairSync('ed25519');
const digest = input => createHash('sha256').update(input).digest('hex');
const expected = {
  schema: 'dacs-lab/test-buyer-acceptance/v1',
  reviewId: 'synthetic-metered-request-01',
  resultSha256: digest('synthetic metered result'),
  currency: 'USD',
  approvedCeilingMicroUsd: 4275,
};
const example = { ...expected, quotedMicroUsd: 4275, reportedPaidMicroUsd: 2000, decision: 'accepted', testOnly: true };
const signed = (statement, key = privateKey) => {
  const bytes = Buffer.from(JSON.stringify(statement));
  return { statementBase64: bytes.toString('base64'), signatureBase64: sign(null, bytes, key).toString('base64') };
};

function check(record, trustedTestKey) {
  if (!record?.signatureBase64) return 'UNVERIFIED_NO_BUYER_SIGNATURE';
  try {
    const bytes = Buffer.from(record.statementBase64, 'base64');
    if (!verify(null, bytes, trustedTestKey, Buffer.from(record.signatureBase64, 'base64'))) return 'INVALID_SIGNATURE';
    const s = JSON.parse(bytes);
    if (Object.entries(expected).some(([key, value]) => s[key] !== value) || s.testOnly !== true || s.decision !== 'accepted') return 'WRONG_CONTEXT_OR_RESULT';
    if (![s.reportedPaidMicroUsd, s.quotedMicroUsd].every(n => Number.isSafeInteger(n) && n >= 0)) return 'INVALID_AMOUNTS';
    if (s.reportedPaidMicroUsd > s.approvedCeilingMicroUsd) return 'OVER_BUDGET';
    return 'PASS_TEST_BUYER_ACCEPTANCE';
  } catch { return 'INVALID_RECORD'; }
}

const record = signed(example);
const cases = [
  ['signed acceptance within budget', check(record, publicKey), 'PASS_TEST_BUYER_ACCEPTANCE'],
  ['missing acceptance signature', check({ ...record, signatureBase64: null }, publicKey), 'UNVERIFIED_NO_BUYER_SIGNATURE'],
  ['edited amount', check({ ...record, statementBase64: Buffer.from(JSON.stringify({ ...example, reportedPaidMicroUsd: 2001 })).toString('base64') }, publicKey), 'INVALID_SIGNATURE'],
  ['untrusted signer', check(signed(example, other.privateKey), publicKey), 'INVALID_SIGNATURE'],
  ['valid signature but over budget', check(signed({ ...example, reportedPaidMicroUsd: 4276 }), publicKey), 'OVER_BUDGET'],
  ['valid signature but wrong result', check(signed({ ...example, resultSha256: digest('different result') }), publicKey), 'WRONG_CONTEXT_OR_RESULT'],
  ['valid signature but wrong request', check(signed({ ...example, reviewId: 'other-request' }), publicKey), 'WRONG_CONTEXT_OR_RESULT'],
];
for (const [label, actual, expectedStatus] of cases) {
  assert.equal(actual, expectedStatus, label);
  console.log('PASS ' + label + ': ' + actual);
}
console.log('7/7 offline checks passed; no real buyer acceptance, delivery, or payment was verified.');

# Which event does this evidence support?

**DACS Integration Lab · 37 controlled cases · 30 December 2026**

Six offline exercises show where a signature or a content match still leaves a decision open. Choose a question to inspect the inputs, expected findings and limits. Every comparison uses simplified Lab records. These are independent studies of public design questions. No organization supplied test results or approved these studies.

| Question | Key finding | Cases |
|---|---|---:|
| [Dispute deadline](release-window.md) | The right file under another deal requires review. | 6 |
| [Two-sided delivery](two-sided-delivery.md) | The sender and recipient may agree on content but identify different retries. | 6 |
| [Payment challenge](verdict-retry.md) | The request can change while the amount, realm and ID stay fixed. | 6 |
| [Signed delivery](delivery-verdict.md) | Identical work can have distinct signed deliveries. | 6 |
| [Delegated action](delegated-outcome.md) | Permission can cover a call whose result belongs to a retry. | 6 |
| [Permission timing](permission-time.md) | A later positive check cannot support a past decision on its own. | 7 |

## Replay

Python 3.12 with cryptography 50.0.0 generated the observations. A separate local Node.js 24 implementation checked the published records and recomputed every decision. Both implementations were run by the Lab. The signed data excludes labels, expected answers and observed verdicts. The deliberately edited controls must fail signature verification.

For a public check save the six raw Markdown files in an empty folder. Run this snippet with Node.js 24 in that folder. It checks fixture integrity and signatures only. Recompute decisions using the field comparisons on each page. No packages, network, wallet or signing keys are required.

```js
const fs = require('node:fs'), crypto = require('node:crypto')
const assert = require('node:assert/strict')
let count = 0
for (const slug of ['release-window','two-sided-delivery','verdict-retry',
                    'delivery-verdict','delegated-outcome','permission-time']) {
  const page = fs.readFileSync(slug + '.md','utf8')
  const line = page.split('```json\n')[1].split('\n')[0]
  assert(page.includes(crypto.createHash('sha256').update(line).digest('hex')))
  const {keys,tests,alternate} = JSON.parse(line)
  function valid(record, role) {
    const x = Buffer.from(keys[role],'base64').toString('base64url')
    const key = {format:'jwk',key:{kty:'OKP',crv:'Ed25519',x}}
    assert.equal(record.data.casebook,slug)
    assert.equal(record.data.role,role)
    return crypto.verify(null,Buffer.from(JSON.stringify(record.data)),key,
                         Buffer.from(record.signature,'base64'))
  }
  if (alternate) assert(valid(alternate,'left'))
  for (const t of tests) {
    assert(valid(t.left,'left'))
    if (t.right) assert.equal(valid(t.right,'right'),t.label !== 'Edited after signing')
    else assert.equal(t.label,'Missing second record')
    count++
  }
}
assert.equal(count,37)
console.log(count,'rows checked')
```

The Lab signs the UTF-8 bytes of each data object with Ed25519. The fixture already stores object keys in sorted order at every depth. All input keys and values use ASCII strings, safe integers or booleans. Preserve field order with no extra whitespace or line break. SHA-256 digests use lowercase hex. Public keys and signatures use standard base64. Verify against a pinned Git revision because a digest in the same file cannot authenticate its publisher.

[All evidence](../README.md)

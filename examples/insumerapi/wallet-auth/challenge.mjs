// Wallet challenge primitive. Reference only; use a durable atomic nonce store in production.
import { randomBytes } from 'node:crypto';
import { getAddress, verifyMessage } from 'ethers';

export class WalletChallenges {
  #pending = new Map();
  constructor({ audience, ttlMs = 60000, clock = Date.now }) {
    if (typeof audience !== 'string' || !audience || !Number.isSafeInteger(ttlMs) || ttlMs <= 0 || ttlMs > 300000) throw new Error('invalid configuration');
    this.audience = audience; this.ttlMs = ttlMs; this.clock = clock;
  }
  issue(wallet, orderId, intentHash) {
    wallet = getAddress(wallet);
    if (typeof orderId !== 'string' || !orderId || !/^0x[0-9a-f]{64}$/.test(intentHash)) throw new Error('invalid order intent');
    const now = this.clock(), nonce = randomBytes(32).toString('hex');
    const challenge = Object.freeze({ schema: 'dacs-lab.wallet-challenge.v1', audience: this.audience, wallet, orderId, intentHash, nonce, issuedAt: now, expiresAt: now + this.ttlMs });
    this.#pending.set(nonce, challenge);
    return challenge;
  }
  authenticate(nonce, signature, {wallet, orderId, intentHash}) {
    const c = this.#pending.get(nonce), now = this.clock();
    if (!c || now < c.issuedAt || now >= c.expiresAt) throw new Error('unknown or expired challenge');
    if (getAddress(wallet) !== c.wallet || orderId !== c.orderId || intentHash !== c.intentHash) throw new Error('order context mismatch');
    if (getAddress(verifyMessage(challengeMessage(c), signature)) !== c.wallet) throw new Error('wallet signature mismatch');
    this.#pending.delete(nonce);
    return Object.freeze({ challenge: c, signature, authenticatedAt: now });
  }
}
export function challengeMessage(c) {
  return JSON.stringify([c.schema,c.audience,c.wallet,c.orderId,c.intentHash,c.nonce,c.issuedAt,c.expiresAt]);
}

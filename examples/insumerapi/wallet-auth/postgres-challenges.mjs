import assert from 'node:assert/strict';
export const challengeSchema='CREATE TABLE IF NOT EXISTS dacs_contract_challenges (nonce TEXT PRIMARY KEY, challenge JSONB NOT NULL, consumed BOOLEAN NOT NULL DEFAULT false)';
export class PostgresChallenges {
 constructor(db){this.db=db;}
 async put(c){await this.db.query('INSERT INTO dacs_contract_challenges(nonce,challenge) VALUES($1,$2)',[c.nonce,JSON.stringify(c)]);}
 async get(nonce){const r=await this.db.query('SELECT challenge FROM dacs_contract_challenges WHERE nonce=$1 AND NOT consumed',[nonce]);return r.rows[0]?.challenge;}
 async consume(c,now){const r=await this.db.query("UPDATE dacs_contract_challenges SET consumed=true WHERE nonce=$1 AND NOT consumed AND challenge=$2::jsonb AND (challenge->>'expiresAt')::bigint>$3 RETURNING nonce",[c.nonce,JSON.stringify(c),now]);assert.equal(r.rowCount,1,'challenge already consumed or expired');}
}

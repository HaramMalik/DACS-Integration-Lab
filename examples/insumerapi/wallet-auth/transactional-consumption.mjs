import assert from 'node:assert/strict';
// PostgreSQL-compatible client/pool; provision schema through a controlled migration.
export const consumptionSchema='CREATE TABLE IF NOT EXISTS dacs_consumed (issuer TEXT NOT NULL, attestation_id TEXT NOT NULL, consumed_at TIMESTAMPTZ NOT NULL DEFAULT now(), PRIMARY KEY (issuer, attestation_id))';
export class TransactionalConsumption {
 constructor(db,issuer){assert.ok(db&&typeof db.query==='function'&&typeof issuer==='string'&&issuer.length);this.db=db;this.issuer=issuer;}
 async consume(id){assert.ok(typeof id==='string'&&id.length);const r=await this.db.query('INSERT INTO dacs_consumed (issuer, attestation_id) VALUES ($1,$2) ON CONFLICT DO NOTHING RETURNING attestation_id',[this.issuer,id]);assert.equal(r.rowCount,1,'attestation already consumed');}
}

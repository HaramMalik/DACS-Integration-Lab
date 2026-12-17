import {loadBindingEvidence,verifyBindingEvidence} from './key-binding.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,statSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {retainEvidence} from './evidence-store.mjs';
test('private evidence persists across reads and cannot be overwritten',()=>{
 const dir=mkdtempSync(join(tmpdir(),'dacs-retention-'));
 try{
 const path=join(dir,'order.json');
 const evidence={envelope:{body:{orderId:'storage-test'}},issuer:{fixture:true},jwks:JSON.parse(readFileSync(new URL('../live/jwks.json',import.meta.url),'utf8'))};
 retainEvidence(path,evidence);
 const saved=JSON.parse(readFileSync(path,'utf8'));
 assert.deepEqual(saved,{...evidence,keyBinding:loadBindingEvidence()});
 const altered=structuredClone(saved.keyBinding);altered.tx.input='0x00';
 assert.throws(()=>verifyBindingEvidence(evidence.jwks,altered));
 const changed=structuredClone(saved.keyBinding);changed.binding.contentAddress='0x00';
 assert.throws(()=>verifyBindingEvidence(evidence.jwks,changed));
 if(process.platform!=='win32')assert.equal(statSync(path).mode&0o777,0o600);
 assert.throws(()=>retainEvidence(path,evidence),{code:'EEXIST'});
 }finally{rmSync(dir,{recursive:true,force:true});}
});

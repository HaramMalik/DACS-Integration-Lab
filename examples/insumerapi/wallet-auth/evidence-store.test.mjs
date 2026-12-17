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
 const evidence={envelope:{body:{orderId:'storage-test'}},issuer:{fixture:true},jwks:{keys:[]}};
 retainEvidence(path,evidence);
 assert.deepEqual(JSON.parse(readFileSync(path,'utf8')),evidence);
 if(process.platform!=='win32')assert.equal(statSync(path).mode&0o777,0o600);
 assert.throws(()=>retainEvidence(path,evidence),{code:'EEXIST'});
 }finally{rmSync(dir,{recursive:true,force:true});}
});

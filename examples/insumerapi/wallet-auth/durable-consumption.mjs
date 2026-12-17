import {AttestationConsumption} from './order-evidence.mjs';
import {createHash} from 'node:crypto';
import {openSync,closeSync,fsyncSync,writeFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
// Dedicated private directory on a trusted local filesystem. Fail closed on errors.
// Distributed deployments require a shared transactional database instead.
export class DurableConsumption extends AttestationConsumption {
 constructor(directory){super();const s=statSync(directory);assert.ok(s.isDirectory()&&(s.mode&0o077)===0,'private directory required');this.directory=directory;}
 consume(id){
  assert.ok(typeof id==='string'&&id.length>0);
  const path=join(this.directory,createHash('sha256').update(id).digest('hex'));
  let fd;
  try{fd=openSync(path,'wx',0o600);}catch(e){if(e.code==='EEXIST')throw Error('attestation already consumed');throw e;}
  try{writeFileSync(fd,'consumed\n');fsyncSync(fd);}finally{closeSync(fd);}
  const dir=openSync(this.directory,'r');try{fsyncSync(dir);}finally{closeSync(dir);}
 }
}

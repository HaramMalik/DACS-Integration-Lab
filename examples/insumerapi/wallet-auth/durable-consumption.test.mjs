import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn} from 'node:child_process';
import {DurableConsumption} from './durable-consumption.mjs';
test('atomic consumption across processes and restart',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'dacs-consume-'));
 try{
 const url=new URL('./durable-consumption.mjs',import.meta.url).href;
 const run=()=>new Promise((resolve,reject)=>{const p=spawn(process.execPath,['--input-type=module','-e',`import {DurableConsumption} from ${JSON.stringify(url)};try{new DurableConsumption(process.argv[1]).consume('same');}catch(e){process.exit(e.message==='attestation already consumed'?2:3)}`,dir],{stdio:'ignore'});p.on('error',reject);p.on('exit',resolve);});
 assert.deepEqual((await Promise.all([run(),run()])).sort(),[0,2]);
 assert.throws(()=>new DurableConsumption(dir).consume('same'),/already consumed/);
 new DurableConsumption(dir).consume('different');
 }finally{rmSync(dir,{recursive:true,force:true});}
});

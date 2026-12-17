import test from 'node:test';
import assert from 'node:assert/strict';
import {intentHash} from './live-request.mjs';
import {AttestationConsumption} from './order-evidence.mjs';
test('intent hash stable under recursive object key reordering',()=>{
 assert.equal(intentHash([{type:'account_code',chainId:1,expect:'none'}]),intentHash([{expect:'none',chainId:1,type:'account_code'}]));
 assert.equal(intentHash([{a:{x:1,y:2},b:[1,2]}]),intentHash([{b:[1,2],a:{y:2,x:1}}]));
 assert.notEqual(intentHash([{a:[1,2]}]),intentHash([{a:[2,1]}]));
 assert.notEqual(intentHash([{expect:'none'}]),intentHash([{expect:'contract'}]));
});
test('consumption rejects repeated ID and accepts distinct ID',()=>{
 const s=new AttestationConsumption();
 s.consume('A');assert.throws(()=>s.consume('A'),/already consumed/);s.consume('B');
 assert.throws(()=>s.consume(''));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {encodeRlp,keccak256} from 'ethers';
import {accountValue} from './account-proof.mjs';
const wallet='0x0000000000000000000000000000000000000001';
const other='0x0000000000000000000000000000000000000002';
const value=encodeRlp(['0x','0x01',keccak256('0x80'),keccak256('0x')]);
const leaf=encodeRlp(['0x20'+keccak256(wallet).slice(2),value]);
test('account inclusion and divergent leaf absence',()=>{
 assert.equal(accountValue(keccak256(leaf),wallet,[leaf]),value);
 assert.equal(accountValue(keccak256(leaf),other,[leaf]),null);
});
test('reject wrong root and missing nodes',()=>{
 assert.throws(()=>accountValue(keccak256('0x1234'),wallet,[leaf]));
 assert.throws(()=>accountValue(keccak256(leaf),wallet,[]));
});
test('empty trie absence',()=>assert.equal(accountValue(keccak256('0x80'),wallet,[]),null));

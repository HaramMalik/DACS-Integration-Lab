import assert from 'node:assert/strict';
import {finalizedHeader} from './finalized-header.mjs';
// Require agreement of all configured independently operated providers.
// This is RPC quorum, not consensus light-client verification.
export async function quorumHeader(blockNumber,providers){
 assert.ok(Array.isArray(providers)&&providers.length>=2);
 assert.equal(new Set(providers.map(x=>new URL(x).hostname)).size,providers.length);
 const anchors=await Promise.all(providers.map(rpc=>finalizedHeader(blockNumber,{rpc})));
 const first=anchors[0];
 for(const a of anchors){for(const k of ['hash','stateRoot','number','timestamp']){assert.ok(first.header[k]);assert.equal(a.header[k],first.header[k],'RPC disagreement: '+k);}}
 return {...first,providers:providers.map(x=>new URL(x).hostname)};
}

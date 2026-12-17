import {loadBindingEvidence,verifyBindingEvidence} from './key-binding.mjs';
import {openSync,writeFileSync,fsyncSync,closeSync,readFileSync} from 'node:fs';
import {verifyOrder} from './order-evidence.mjs';
// Caller must select a private directory outside the repository.
// Exclusive creation prevents accidental replacement of existing evidence.
export function retainEvidence(path,{envelope,issuer,jwks}){
 const keyBinding=loadBindingEvidence();
 verifyBindingEvidence(jwks,keyBinding);
 const fd=openSync(path,'wx',0o600);
 try {writeFileSync(fd,JSON.stringify({envelope,issuer,jwks,keyBinding}));fsyncSync(fd);}
 finally {closeSync(fd);}
}
export function replayEvidence(path,{publicKey,audience,orderId,trustedJwks}){
 const {envelope,issuer,jwks,keyBinding}=JSON.parse(readFileSync(path,'utf8'));
 verifyBindingEvidence(trustedJwks,keyBinding);
 verifyBindingEvidence(jwks,keyBinding);
 return verifyOrder({envelope,issuer,jwks:trustedJwks,publicKey,audience,orderId});
}

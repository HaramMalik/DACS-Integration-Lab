import assert from 'node:assert/strict';
import { Wallet } from 'ethers';
import { WalletChallenges, challengeMessage } from './challenge.mjs';
import { intentHash, requestEligibility } from './live-request.mjs';
const wallet=Wallet.createRandom();
const store=new WalletChallenges({audience:'dacs-lab-live-reference'});
const conditions=[{type:'token_balance',chainId:1,contractAddress:'native',threshold:'1'}];
const orderId='live-smoke-'+crypto.randomUUID();
const c=store.issue(wallet.address,orderId,intentHash(conditions));
const r=await requestEligibility({store,nonce:c.nonce,signature:await wallet.signMessage(challengeMessage(c)),wallet:wallet.address,orderId,conditions});
let data=r.issuerResult.structuredContent;
if(!data){const entry=r.issuerResult.content?.find(x=>x.type==='text');assert.ok(entry,'missing issuer content');data=JSON.parse(entry.text);}
const d=data.data??data;
assert.ok(d.attestation?.id && typeof d.attestation.pass==='boolean','missing attestation');
assert.ok(typeof d.jwt==='string'&&typeof d.pqJwt==='string','missing signed JWTs');
console.log(JSON.stringify({wallet:wallet.address,attestationId:d.attestation.id,reportedPass:d.attestation.pass,decision:'unverified',note:'Connectivity only; no authorization or bearer artifacts published'}));

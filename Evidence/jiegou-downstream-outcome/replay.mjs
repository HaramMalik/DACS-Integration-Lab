import assert from "node:assert/strict";
import { createHash, generateKeyPairSync, sign, verify } from "node:crypto";

const event = {"accountId":"acct-schema-fixture","actorId":"user-1","actorEmail":"approver@example.com","action":"approval.granted","resourceType":"workflow_run","resourceId":"run-42","metadata":{"note":"schema fixture","zeta":1,"alpha":[2,"b",null]},"timestamp":"2026-01-02T03:04:05.678Z"};
const canon = x => Array.isArray(x) ? '['+x.map(canon).join(',')+']' : x && typeof x === 'object' ?
  '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join(',')+'}' : JSON.stringify(x);
const digest = x => createHash("sha256").update(x).digest("hex");
const eventHash = e => digest('0'.repeat(64)+'\n'+canon({after:null,agentContext:null,before:null,resourceName:null,...e}));
const expected = "2241d1b09861bb08aecb0d5f9727cc2ca02433fffc9506684f03d501df2f7598";
assert.equal(eventHash(event),expected);

const issuer = generateKeyPairSync("ed25519");
const lab = generateKeyPairSync("ed25519");
const unrelated = generateKeyPairSync("ed25519");
const bytes=(domain,body)=>Buffer.from(domain+"\n"+canon(body));
const seal=(key,domain,body)=>({body,sig:sign(null,bytes(domain,body),key).toString("base64")});
const valid=(key,domain,r)=>verify(null,bytes(domain,r.body),key,Buffer.from(r.sig,"base64"));
const artifact=Buffer.from("Demo monthly report, version 2\n");
const spec={tenant:event.accountId,run:event.resourceId,sourceEventHash:expected,destination:"synthetic-workspace-A",artifactHash:digest(artifact)};

const endpointAck={...spec,observedAt:"2026-01-02T03:05:00Z",state:"received",requestId:"synthetic-ack-01"};
const ackDomain="dacs-lab.downstream-ack.v1", linkDomain="dacs-lab.outcome-link.v1";
const fixture=seal(issuer.privateKey,ackDomain,endpointAck);
function assess(source,observedBytes,ack){
 if (eventHash(source)!==expected) return "source-mismatch";
 if (!ack) return "outcome-unknown";
 if (!valid(issuer.publicKey,ackDomain,ack)) return "untrusted-outcome";
 for(const k of Object.keys(spec)) if(ack.body[k]!==spec[k]) return "context-mismatch";
 if(digest(observedBytes)!==ack.body.artifactHash) return "artifact-mismatch";
 if(!(Date.parse(ack.body.observedAt)>Date.parse(source.timestamp))) return "invalid-time";
 if(ack.body.state!=="received") return ack.body.state==="failed" ? "downstream-failed" : "outcome-unknown";
 return "delivery-confirmed-in-fixture";
}
const signed=(overrides)=>seal(issuer.privateKey,ackDomain,{...endpointAck,...overrides});
const tests=[
["official golden vector reproduced",()=>eventHash(event),expected],
["signed downstream receipt and exact bytes",()=>assess(event,artifact,fixture),"delivery-confirmed-in-fixture"],
["missing outcome stays unknown",()=>assess(event,artifact,null),"outcome-unknown"],
["wrong artifact rejected",()=>assess(event,Buffer.from("version 1"),fixture),"artifact-mismatch"],
["wrong run rejected",()=>assess(event,artifact,signed({run:"run-43"})),"context-mismatch"],
["wrong destination rejected",()=>assess(event,artifact,signed({destination:"synthetic-workspace-B"})),"context-mismatch"],
["wrong issuer rejected",()=>assess(event,artifact,seal(unrelated.privateKey,ackDomain,endpointAck)),"untrusted-outcome"],
["signed failure not promoted",()=>assess(event,artifact,signed({state:"failed"})),"downstream-failed"],
["changed source rejected",()=>assess({...event,resourceId:"run-99"},artifact,fixture),"source-mismatch"],
["backdated ACK rejected",()=>assess(event,artifact,signed({observedAt:"2026-01-01T00:00:00Z"})),"invalid-time"],
["signed DACS lab outcome-link replay",()=>{const link=seal(lab.privateKey,linkDomain,{...spec,outcomeReceiptHash:digest(canon(fixture)),scope:"synthetic",verdict:assess(event,artifact,fixture)}); return valid(lab.publicKey,linkDomain,link)&&link.body.outcomeReceiptHash===digest(canon(fixture));},true]
];
for(const [name,run,want] of tests){assert.equal(run(),want,name);console.log("PASS: "+name);}
console.log("11 passed; published approval fixture + synthetic downstream service; no live JieGou account, export, or recipient used.");

import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
test('MCP stdio lifecycle and restricted tools',()=>{
 const req=(id,method,params)=>({jsonrpc:'2.0',id,method,params});
 const messages=[req(0,'tools/list'),req(1,'initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'test',version:'1'}}),{jsonrpc:'2.0',method:'notifications/initialized'},req(2,'tools/list'),req(3,'tools/call',{name:'dacs_get_capabilities'}),req(4,'tools/call',{name:'dacs_verify_reference_fixture'}),req(5,'tools/call',{name:'dacs_verify_reference_fixture',arguments:{path:'/etc/passwd'}}),req(6,'tools/call',{name:'pay'}),req(7,'unknown')];
 const p=spawnSync(process.execPath,[fileURLToPath(new URL('./server.mjs',import.meta.url))],{input:messages.map(x=>JSON.stringify(x)).join('\n')+'\n',encoding:'utf8',timeout:20000});
 assert.equal(p.status,0,p.stderr);const rows=Object.fromEntries(p.stdout.trim().split('\n').map(JSON.parse).map(x=>[x.id,x]));
 assert.equal(rows[0].error.code,-32600);assert.equal(rows[1].result.protocolVersion,'2025-11-25');assert.equal(rows[2].result.tools.length,4);
 assert.equal(JSON.parse(rows[3].result.content[0].text).live,false);
 assert.equal(rows[4].result.isError,false);assert.match(JSON.parse(rows[4].result.content[0].text).output,/Rejected: same signer repeated/);
 assert.equal(rows[5].error.code,-32602);assert.equal(rows[6].error.code,-32602);assert.equal(rows[7].error.code,-32601);
});

import {discoverAgents} from './directory.mjs';
test('directory adapter preserves untrusted status and refuses unsafe configuration',async()=>{
 const origin='https://directory.example';
 const result=await discoverAgents({origin,fetcher:async(url,options)=>{
 assert.equal(url.href,origin+'/api/dacs/listings');assert.equal(options.redirect,'error');
 return Response.json({listings:[{id:'fixture'}]});
 }});
 assert.equal(result.identityVerified,false);assert.equal(result.transactionReadiness,'unassessed');
 await assert.rejects(discoverAgents({origin:'http://directory.example'}),/Invalid directory origin/);
 await assert.rejects(discoverAgents({origin,fetcher:async()=>new Response('bad',{status:503})}),/Directory unavailable/);
 await assert.rejects(discoverAgents({origin,fetcher:async()=>Response.json({data:'x'.repeat(262144)})}),/too large/);
});

import {inspectIdentity} from './identity.mjs';
test('identity parsing never implies authentication',async()=>{
 const reference='did:demos:agent:'+'a'.repeat(64);
 const load=async()=>({parseDemosAgentClaimReference:r=>r===reference?{canonicalReference:r,canonicalIdentity:r}:null});
 assert.equal((await inspectIdentity(reference,load)).disposition,'indeterminate');
 assert.equal((await inspectIdentity(reference,load)).identityVerified,false);
 assert.equal((await inspectIdentity('bad',load)).disposition,'invalid-reference');
 await assert.rejects(inspectIdentity('x'.repeat(2049),load));
 await assert.rejects(inspectIdentity(reference,async()=>{throw Error('SDK unavailable')}));
});

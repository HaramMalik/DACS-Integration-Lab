import {createInterface} from 'node:readline';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {discoverAgents} from './directory.mjs';
import {inspectIdentity} from './identity.mjs';
const version='2025-11-25';
const tools=[
{name:'dacs_inspect_identity',description:'SDK identity reference parsing only; never authenticates ownership',inputSchema:{type:'object',properties:{reference:{type:'string',maxLength:2048}},required:['reference'],additionalProperties:false}},
{name:'dacs_discover_agents',description:'Read candidates from operator-configured DACS directory; not verified identity or authorization',inputSchema:{type:'object',additionalProperties:false}},
{name:'dacs_get_capabilities',description:'Report prototype capabilities and limitations',inputSchema:{type:'object',additionalProperties:false}},
{name:'dacs_verify_reference_fixture',description:'Replay pinned local legacy DACS fixture; not arbitrary bundle verification or live conformance',inputSchema:{type:'object',additionalProperties:false}}
];
let state=0;
const send=x=>process.stdout.write(JSON.stringify(x)+'\n');
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
 let r;try{r=JSON.parse(line)}catch{send({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}});continue}
 const id=r?.id;
 const fail=(code,message)=>send({jsonrpc:'2.0',id:id??null,error:{code,message}});
 const ok=result=>send({jsonrpc:'2.0',id,result});
 if(!r||r.jsonrpc!=='2.0'||typeof r.method!=='string'){fail(-32600,'Invalid request');continue}
 if(id===undefined){if(r.method==='notifications/initialized'&&state===1)state=2;continue}
 if(r.method==='ping'){ok({});continue}
 if(r.method==='initialize'&&state===0){state=1;ok({protocolVersion:version,capabilities:{tools:{}},serverInfo:{name:'dacs-lab-gateway',version:'0.1.0'}});continue}
 if(state!==2){fail(-32600,'Not initialized');continue}
 if(r.method==='tools/list'){ok({tools});continue}
 if(r.method!=='tools/call'){fail(-32601,'Unknown method');continue}
 const name=r.params?.name,args=r.params?.arguments??{};
 if(!tools.some(t=>t.name===name)||!args||typeof args!=='object'||Array.isArray(args)||(name==='dacs_inspect_identity'?(Object.keys(args).length!==1||typeof args.reference!=='string'||args.reference.length>2048):Object.keys(args).length)){fail(-32602,'Invalid tool or arguments');continue}
 let result;
 try{
 result=name==='dacs_inspect_identity'?await inspectIdentity(args.reference):name==='dacs_discover_agents'?await discoverAgents():name==='dacs_get_capabilities'?{scope:'offline prototype',live:false,arbitraryBundleVerification:false,discoveryConfigured:Boolean(process.env.DACS_DIRECTORY_ORIGIN),payments:false,protocolVersion:version}:{
 scope:'pinned legacy fixture only',live:false,output:execFileSync(process.execPath,[fileURLToPath(new URL('../lifecycle.mjs',import.meta.url))],{encoding:'utf8',timeout:10000,maxBuffer:65536})};
 ok({content:[{type:'text',text:JSON.stringify(result)}],isError:false});
 }catch{ok({content:[{type:'text',text:'Tool unavailable or verification failed'}],isError:true})}
}

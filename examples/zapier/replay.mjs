import assert from 'node:assert/strict'
// Offline illustration. All identifiers and the independent lookup are simulated.
const base={approved:'C001',requested:'C001',result:{ok:true,channel:'C001',ts:'1700000000.000021'},lookup:null}
function evaluate({approved,requested,result,lookup,scheduled=false}){
 if(!approved) return 'no approval'
 if(!requested) return 'required input missing'
 if(requested!==approved) return 'outside allowed channel'
 if(!result) return 'no result'
 if(result.ok===false) return 'unsuccessful result'
 if(result.ok!==true && !result.scheduled_message_id) return 'unsuccessful result'
 if(!result.channel) return 'destination unresolved'
 if(result.channel!==approved) return 'reported channel mismatch'
 if(scheduled || result.scheduled_message_id) return 'pending scheduled post'
 if(typeof result.ts!=='string'||!/^\d+\.\d{6}$/.test(result.ts)) return 'timestamp unresolved'
 if(!lookup) return 'reported only'
 if(lookup.channel!==result.channel || lookup.ts!==result.ts) return 'lookup mismatch'
 return 'simulated lookup match'
}
const alt={...base.result,channel:'C002'}
const record={channel:'C001',ts:base.result.ts}
const cases=[
 ['approved A, requested A, result A',{},'reported only'],
 ['matching record',{lookup:record},'simulated lookup match'],
 ['restricted B',{requested:'C002',result:null},'outside allowed channel'],
 ['absent input',{requested:null,result:null},'required input missing'],
 ['no local grant',{approved:null,result:null},'no approval'],
 ['request without result',{result:null},'no result'],
 ['unsuccessful response',{result:{ok:false}},'unsuccessful result'],
 ['absent output channel',{result:{ok:true,ts:record.ts}},'destination unresolved'],
 ['inconsistent output',{result:alt},'reported channel mismatch'],
 ['scheduling fields only',{result:{channel:'C001',scheduled_message_id:'Q02',post_at:100}},'pending scheduled post'],
 ['scheduled',{scheduled:true,result:{ok:true,channel:'C001',scheduled_message_id:'Q01'}},'pending scheduled post'],
 ['absent ts',{result:{ok:true,channel:'C001'}},'timestamp unresolved'],
 ['numeric ts',{result:{...base.result,ts:1700000000}},'timestamp unresolved'],
 ['lookup in B',{lookup:{...record,channel:'C002'}},'lookup mismatch'],
 ['different message',{lookup:{...record,ts:'1700000000.000022'}},'lookup mismatch']
]
const results=cases.map(([name,changes,expected])=>{
 const input={...base,...changes}
 const outcome=evaluate(input)
 assert.equal(outcome,expected,name)
 return {name,input,expected,outcome}
})
console.log(JSON.stringify(results,null,2))

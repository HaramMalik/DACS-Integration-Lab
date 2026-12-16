import assert from 'node:assert/strict'
// Synthetic evidence only. Matching text, timing and sender cannot establish a unique causal link.
function assess({approved,requested,ack,now,cancel,observed=[]}){
 if(!approved||approved!==requested) return 'outside approval'
 if(!Number.isSafeInteger(now)||now<0||ack?.ok===false) return 'unresolved'
 if(typeof ack?.scheduled_message_id!=='string'||!ack.scheduled_message_id.trim()||ack.post_at<=0||ack.channel!==approved||!Number.isSafeInteger(ack.post_at)) return 'unresolved'
 const cancelled=cancel?.confirmed===true&&cancel.id===ack.scheduled_message_id&&cancel.channel===approved
 const candidates=observed.filter(m=>m.channel===approved&&m.sameSender===true&&m.sameText===true&&m.nearScheduledTime===true)
 if(cancelled) return candidates.length?'conflicting evidence':'cancellation reported'
 if(now<ack.post_at) return 'pending'
 if(!candidates.length) return 'unresolved'
 return candidates.length===1?'candidate only':'ambiguous'
}
const base={approved:'A',requested:'A',ack:{channel:'A',scheduled_message_id:'Q1',post_at:100},now:120}
const candidate={channel:'A',sameSender:true,sameText:true,nearScheduledTime:true}
const cancel={id:'Q1',channel:'A',confirmed:true}
for(const [name,delta,expected] of [
 ['missing clock',{now:null},'unresolved'],
 ['failed schedule',{ack:{...base.ack,ok:false}},'unresolved'],
 ['unconfirmed sender',{observed:[{...candidate,sameSender:'false'}]},'unresolved'],
 ['before scheduled time',{now:99},'pending'],
 ['time passed',{},'unresolved'],
 ['one plausible post',{observed:[candidate]},'candidate only'],
 ['two plausible posts',{observed:[candidate,candidate]},'ambiguous'],
 ['other channel',{observed:[{...candidate,channel:'B'}]},'unresolved'],
 ['cancellation',{cancel},'cancellation reported'],
 ['different cancellation',{cancel:{...cancel,id:'Q2'}},'unresolved'],
 ['candidate plus cancellation',{cancel,observed:[candidate]},'conflicting evidence'],
 ['wrong destination',{requested:'B'},'outside approval'],
 ['missing scheduling ID',{ack:{channel:'A',post_at:100}},'unresolved']
]){
 const actual=assess({...base,...delta})
 assert.equal(actual,expected,name)
 console.log(name,'=>',actual)
}

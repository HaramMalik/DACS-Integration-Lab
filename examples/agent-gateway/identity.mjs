// SDK is supplied by the operator from a reviewed source build.
export async function inspectIdentity(reference,load=()=>import('@kynesyslabs/dacs/identity')){
 if(typeof reference!=='string'||reference.length>2048)throw Error('Invalid reference');
 const sdk=await load();
 const parsed=sdk.parseDemosAgentClaimReference(reference);
 if(!parsed)return {disposition:'invalid-reference',identityVerified:false};
 return {disposition:'indeterminate',canonicalReference:parsed.canonicalReference,canonicalIdentity:parsed.canonicalIdentity,identityVerified:false,reason:'No authenticated current CCI resolution or finality evidence'};
}

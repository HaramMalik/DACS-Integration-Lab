// Operator-configured catalog only; never accept a URL from an agent.
export async function discoverAgents({origin=process.env.DACS_DIRECTORY_ORIGIN,fetcher=fetch}={}){
 if(!origin)throw Error('Directory not configured');
 const base=new URL(origin);
 if(base.protocol!=='https:'||base.username||base.password||base.pathname!=='/'||base.search||base.hash)throw Error('Invalid directory origin');
 const url=new URL('/api/dacs/listings',base);
 const response=await fetcher(url,{redirect:'error',signal:AbortSignal.timeout(5000),headers:{accept:'application/json'}});
 if(!response.ok||!response.headers.get('content-type')?.includes('application/json'))throw Error('Directory unavailable');
 const reader=response.body.getReader();let size=0;const chunks=[];
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>262144)throw Error('Directory response too large');chunks.push(value)}}finally{await reader.cancel()}
 const catalog=JSON.parse(Buffer.concat(chunks).toString('utf8'));
 if(!catalog||typeof catalog!=='object')throw Error('Invalid catalog response');
 return {scope:'untrusted catalog candidates',transactionReadiness:'unassessed',identityVerified:false,source:url.href,catalog};
}

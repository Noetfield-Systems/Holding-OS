// Vercel UI adapter; Cloudflare D1 remains the single writer. No automatic retry of mutations.
export default async function handler(req,res){
 const respond=(s,b)=>{res.statusCode=s;res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(b))};
 let origin;try{origin=new URL(process.env.HOLDING_API_ORIGIN??'');if(origin.protocol!=='https:'||origin.username||origin.password||origin.pathname!=='/'||origin.search||origin.hash)throw Error()}catch{return respond(503,{error:'Cloudflare API origin not configured'})}
 const u=new URL(req.url,'http://localhost');const route=u.searchParams.get('route')??'';
 if(!/^(catalog|health|portfolio|join|missions|interest|operator\/(overview|venture|metric|ledger|review|receipt|task|routine))$/.test(route))return respond(404,{error:'Not found'});
 const method=req.method;if(!['GET','POST'].includes(method))return respond(405,{error:'Method not allowed'});
 const headers={Accept:'application/json'};if(req.headers.authorization)headers.Authorization=req.headers.authorization;
 let body;if(method==='POST'){headers['Content-Type']='application/json';body=typeof req.body==='string'?req.body:JSON.stringify(req.body??{});if(Buffer.byteLength(body)>12000)return respond(413,{error:'Body too large'})}
 try{const upstream=await fetch(new URL('/api/'+route,origin),{method,headers,body,redirect:'error',signal:AbortSignal.timeout(8000)});res.statusCode=upstream.status;res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');res.end(await upstream.text())}catch{return respond(502,{error:'Cloudflare upstream unavailable'})}
}

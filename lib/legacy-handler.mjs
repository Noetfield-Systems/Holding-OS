import {randomUUID,randomBytes,createHash,timingSafeEqual} from 'node:crypto';
import {db} from '../lib/db.mjs';
import {lanes,missions} from '../data/catalog.mjs';
import {email,required,evidenceUrl,ledgerEntry,progressIndex,publicVenture,metrics} from '../lib/domain.mjs';
const hash=s=>createHash('sha256').update(s).digest('hex');
const token=()=>randomBytes(32).toString('hex');
function fail(status,message){throw Object.assign(Error(message),{status})}
function operator(req){const k=process.env.OPERATOR_KEY??'';const a=req.headers.authorization??'';if(k.length<32||!timingSafeEqual(Buffer.from(hash(a)),Buffer.from(hash('Bearer '+k))))fail(401,'Operator authentication required')}
async function body(req){if(req.body!==undefined){const b=typeof req.body==='string'?JSON.parse(req.body):req.body;if(!b||typeof b!=='object'||JSON.stringify(b).length>12000)fail(400,'Invalid body');return b}let s='';for await(const chunk of req){s+=chunk;if(s.length>12000)fail(413,'Body too large')}try{return JSON.parse(s)}catch{fail(400,'Invalid JSON')}}
function json(res,status,data){res.statusCode=status;res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(data))}
async function member(p,req){const a=req.headers.authorization??'';if(!a.startsWith('Bearer '))fail(401,'Member token required');const r=await p.query('SELECT member_id FROM member_tokens WHERE token_hash=$1',[hash(a.slice(7))]);if(!r.rowCount)fail(401,'Invalid member token');return r.rows[0].member_id}
export default async function handler(req,res){try{
 const u=new URL(req.url,'http://localhost');const route=u.searchParams.get('route')??u.pathname.replace(/^\/api\//,'');const method=req.method;
 if(method==='GET'&&route==='health')return json(res,200,{service:'holding-os',databaseConfigured:!!process.env.DATABASE_URL});
 if(method==='GET'&&route==='catalog')return json(res,200,{lanes,missions});
 if(method==='GET'&&route==='portfolio'){
  if(!process.env.DATABASE_URL)return json(res,200,{state:'not_connected',ventures:[]});
  const p=db();const v=await p.query('SELECT id,name,lane,description,public_authorized FROM ventures WHERE public_authorized=true ORDER BY name');const e=await p.query('SELECT m.venture_id,m.metric,m.score,m.verified FROM evidence_metrics m JOIN ventures v ON v.id=m.venture_id WHERE v.public_authorized=true AND m.verified=true');return json(res,200,{state:'connected',ventures:v.rows.map(x=>({...publicVenture(x),index:progressIndex(e.rows.filter(m=>m.venture_id===x.id))}))});
 }
 if(method==='POST'&&route==='join'){
  const b=await body(req);const address=email(b.email);if(b.consent!==true)fail(400,'Consent required');if(!['builder','explorer','partner'].includes(b.role))fail(400,'Invalid role');const p=db();const id=randomUUID(),code=randomBytes(8).toString('hex'),secret=token();const c=await p.connect();try{await c.query('BEGIN');const r=await c.query('INSERT INTO members(id,email,role,referral_code,referred_by,consent_at) VALUES($1,$2,$3,$4,(SELECT id FROM members WHERE referral_code=$5),now()) ON CONFLICT(email) DO NOTHING RETURNING id',[id,address,b.role,code,typeof b.referral==='string'?b.referral.slice(0,40):null]);if(!r.rowCount)fail(409,'Already registered; contact the operator for recovery');await c.query('INSERT INTO member_tokens(token_hash,member_id) VALUES($1,$2)',[hash(secret),id]);await c.query('COMMIT');return json(res,201,{id,referralCode:code,memberToken:secret})}catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}
 }
 if(method==='POST'&&route==='missions'){
  const b=await body(req);if(!missions.some(m=>m.id===b.missionId))fail(400,'Unknown mission');const ev=evidenceUrl(b.evidence);const p=db(),id=await member(p,req);const r=await p.query('INSERT INTO submissions(id,member_id,mission_id,evidence) VALUES($1,$2,$3,$4) ON CONFLICT(member_id,mission_id,evidence) DO NOTHING RETURNING id,status',[randomUUID(),id,b.missionId,ev]);return json(res,r.rowCount?201:409,r.rows[0]??{error:'Already submitted'});
 }
 if(method==='POST'&&route==='interest'){
  const b=await body(req);if(b.consent!==true)fail(400,'Consent required');const id=randomUUID();await db().query('INSERT INTO capital_interest(id,email,message,consent_at) VALUES($1,$2,$3,now())',[id,email(b.email),required(b.message,1000)]);return json(res,201,{id,status:'received',investmentAccepted:false});
 }
 if(route.startsWith('operator/')){
  operator(req);const p=db();
  if(method==='GET'&&route==='operator/overview'){const [v,s,l,r,i]=await Promise.all([p.query('SELECT * FROM ventures'),p.query('SELECT * FROM submissions ORDER BY created_at DESC LIMIT 100'),p.query('SELECT venture_id,category,currency,SUM(amount_minor)::text AS total_minor FROM ledger GROUP BY 1,2,3'),p.query('SELECT * FROM execution_receipts ORDER BY created_at DESC LIMIT 100'),p.query('SELECT * FROM capital_interest ORDER BY created_at DESC LIMIT 100')]);return json(res,200,{ventures:v.rows,submissions:s.rows,ledger:l.rows,receipts:r.rows,interest:i.rows})}
  if(method!=='POST')fail(405,'Method not allowed');const b=await body(req);
  if(route==='operator/venture'){const id=required(b.id,80),name=required(b.name,100),description=required(b.description,500);if(!lanes.some(x=>x.id===b.lane))fail(400,'Invalid lane');const rights=b.publicAuthorized===true?required(b.rightsReference,500):null;await p.query('INSERT INTO ventures(id,name,lane,description,public_authorized,rights_reference) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(id) DO UPDATE SET name=excluded.name,lane=excluded.lane,description=excluded.description,public_authorized=excluded.public_authorized,rights_reference=excluded.rights_reference',[id,name,b.lane,description,b.publicAuthorized===true,rights]);return json(res,200,{id})}
  if(route==='operator/metric'){if(!metrics.includes(b.metric)||!Number.isInteger(b.score)||b.score<0||b.score>100||b.verified!==true)fail(400,'Verified score required');await p.query('INSERT INTO evidence_metrics(venture_id,metric,score,evidence,verifier,verified) VALUES($1,$2,$3,$4,$5,true) ON CONFLICT(venture_id,metric) DO UPDATE SET score=excluded.score,evidence=excluded.evidence,verifier=excluded.verifier,verified=true,observed_at=now()',[required(b.ventureId,80),b.metric,b.score,evidenceUrl(b.evidence),required(b.verifier,100)]);return json(res,200,{recorded:true})}
  if(route==='operator/ledger'){const x=ledgerEntry(b);const r=await p.query('INSERT INTO ledger(id,venture_id,category,amount_minor,currency,external_id,evidence) VALUES($1,$2,$3,$4,$5,$6,$7) ON CONFLICT(venture_id,external_id) DO NOTHING RETURNING id',[randomUUID(),x.ventureId,x.category,x.amountMinor,x.currency,x.externalId,x.evidence]);return json(res,r.rowCount?201:409,r.rows[0]??{error:'Duplicate receipt'})}
  if(route==='operator/review'){if(!['verified','rejected'].includes(b.status))fail(400,'Invalid review');const r=await p.query('UPDATE submissions SET status=$2 WHERE id=$1 RETURNING id,status',[required(b.id,36),b.status]);return json(res,r.rowCount?200:404,r.rows[0]??{error:'Not found'})}
  if(route==='operator/receipt'){const r=await p.query('INSERT INTO execution_receipts(id,venture_id,mission_id,source,evidence,verifier) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(venture_id,mission_id,source) DO NOTHING RETURNING id',[randomUUID(),required(b.ventureId,80),required(b.missionId,100),required(b.source,100),evidenceUrl(b.evidence),required(b.verifier,100)]);return json(res,r.rowCount?201:409,r.rows[0]??{error:'Duplicate receipt'})}
 }
 return json(res,404,{error:'Not found'});
}catch(e){const status=e.status??(e.code==='23503'?400:e.code==='22P02'?400:e.code?500:400);if(status>=500)console.error('Request failed',e.code??status);return json(res,status,{error:status===503?'Database not configured':status>=500?'Service unavailable':e.code?'Invalid reference':e.message})}}

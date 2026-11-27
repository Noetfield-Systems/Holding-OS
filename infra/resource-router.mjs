// Pure resource selection. Provider availability, entitlement and estimates must come from actual runtime telemetry.
export function selectResource(job,providers,budget={remainingMinor:0}){
 if(!job||!Array.isArray(providers)||!Number.isSafeInteger(budget.remainingMinor)||budget.remainingMinor<0)throw Error('Invalid routing input');
 const eligible=[],excluded=[];
 for(const p of providers){
  let reason;
  if(p.available!==true)reason='unavailable';
  else if(!Array.isArray(p.capabilities)||!p.capabilities.includes(job.capability))reason='capability';
  else if(job.commercial===true&&p.commercialAllowed!==true)reason='commercial_entitlement';
  else if(job.privateData===true&&p.privateDataAllowed!==true)reason='data_policy';
  else if(job.authoritativeWrite===true&&p.authoritative!==true)reason='not_authoritative';
  else if(!Number.isFinite(p.quality)||p.quality<(job.minQuality??0))reason='quality';
  else if(!Number.isFinite(p.remainingCapacity)||p.remainingCapacity<(job.capacityUnits??1))reason='capacity';
  else if(!Number.isSafeInteger(p.estimatedMinor)||p.estimatedMinor<0)reason='unknown_cost';
  else if(p.estimatedMinor>budget.remainingMinor)reason='budget';
  if(reason)excluded.push({id:p.id,reason});else eligible.push(p);
 }
 eligible.sort((a,b)=>a.estimatedMinor-b.estimatedMinor||(a.priority??99)-(b.priority??99)||b.quality-a.quality||String(a.id).localeCompare(String(b.id)));
 return {status:eligible.length?'selected':'deferred',selected:eligible[0]?.id??null,estimatedMinor:eligible[0]?.estimatedMinor??null,fallbacks:eligible.slice(1).map(p=>p.id),excluded};
}

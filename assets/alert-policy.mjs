// Review-only pure selection: deliberately no account, mail transport or network.
const day=/^\d{4}-\d{2}-\d{2}$/;
const norm=x=>typeof x==='string'?x.normalize('NFC').trim().replace(/\s+/gu,' ').toLocaleLowerCase('sv-SE'):'';
const validDay=x=>typeof x==='string'&&day.test(x)&&!isNaN(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
const hours=new Set(['6YE1_gAC_R2G','947z_JGS_Uk2']);
const frequency=new Set(['daily','weekly','instant']);
export function validateSelection(input,groups,places){
 if(!input||!Array.isArray(input.groupIds)||!input.groupIds.length||input.groupIds.length>20||new Set(input.groupIds).size!==input.groupIds.length||input.groupIds.some(x=>!groups.has(x)))return null;
 if(!Array.isArray(input.hours)||!input.hours.length||new Set(input.hours).size!==input.hours.length||input.hours.some(x=>!hours.has(x)))return null;
 if(typeof input.place!=='string'||!places.has(input.place)||!frequency.has(input.frequency)||input.consent!==true)return null;
 const area=places.get(input.place); if(!area||(!area.national&&!norm(area.municipality)))return null;
 return Object.freeze({groupIds:Object.freeze([...input.groupIds]),hours:Object.freeze([...input.hours]),place:input.place,frequency:input.frequency,consent:true});
}
function current(job,today,direct){
 if(!job||job.removed===true||typeof job.application_deadline!=='string'||!validDay(job.application_deadline.slice(0,10))||job.application_deadline.slice(0,10)<today)return false;
 if(direct&&(!validDay(job.reviewUntil)||job.reviewUntil<today||job.direct!==true))return false;
 const published=typeof job.publication_date==='string'?job.publication_date.slice(0,10):'';return validDay(published)&&published<=today;
}
function originalUrl(x){try{let u=new URL(x);if(u.protocol==='https:'&&!u.username&&!u.password&&u.port==='')return u;}catch{}return null;}
function afIdentity(job){const u=originalUrl(job.webpage_url);if(!u||!['arbetsformedlingen.se','www.arbetsformedlingen.se'].includes(u.hostname))return null;const m=u.pathname.match(/^\/platsbanken\/annonser\/(\d+)\/?$/i);return m&&String(job.id)===m[1]?m[1]:null;}
function addressMatch(j,area){if(area.national)return true;const list=Array.isArray(j.workplace_addresses)&&j.workplace_addresses.length?j.workplace_addresses:[j.workplace_address];return list.some(a=>norm(a?.municipality)===norm(area.municipality)&&(!area.town||norm(a?.city)===norm(area.town)));}
export function selectAlertCandidates({selection,groups,places,feed,direct,aliases,today,seen=[],active,revision,expectedRevision,since}){
 const s=validateSelection(selection,groups,places);
 if(!s||active!==true||typeof revision!=='string'||!revision||revision!==expectedRevision||!validDay(today)||!validDay(since)||since>today||!Array.isArray(feed)||!Array.isArray(direct)||!Array.isArray(seen))return [];
 const area=places.get(s.place), known=new Map(direct.map(j=>[j.id,j])), result=new Map(), blocked=new Set(seen);
 // Conflicting removal signals must not produce an outbound notification.
 for(const j of feed){const id=afIdentity(j);if(id&&j.removed===true){blocked.add('af:'+id);if(Object.hasOwn(aliases,id))blocked.add(aliases[id]);}}
 function add(j,key,isDirect){
  if(blocked.has(key)||!current(j,today,isDirect)||j.publication_date.slice(0,10)<since||!s.groupIds.includes(j.occupation_group?.concept_id)||!s.hours.includes(j.working_hours_type?.concept_id)||!addressMatch(j,area))return;
  const u=originalUrl(j.webpage_url);if(!u)return;
  result.set(key,Object.freeze({key,title:j.headline,municipality:j.workplace_address?.municipality??'',url:u.href}));
 }
 // Feed only accepts exact native Platsbanken identity, no opaque/forged URLs or soft-match.
 for(const j of feed){const id=afIdentity(j);if(!id||j.removed===true)continue;
  const directId=Object.hasOwn(aliases,id)?aliases[id]:null;
  if(directId){const d=known.get(directId);if(d&&current(d,today,true))add(d,directId,true);continue;} // stale known original: fail closed for notifications
  add(j,'af:'+id,false);
 }
 for(const j of direct){if(typeof j.id==='string'&&j.id.startsWith('direct:'))add(j,j.id,true);}
 return [...result.values()].sort((a,b)=>a.key.localeCompare(b.key));
}

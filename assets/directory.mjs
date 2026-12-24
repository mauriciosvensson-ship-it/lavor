export const norm=s=>String(s??'').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('sv-SE');
export const isCurrent=(j,today)=>/^\d{4}-\d{2}-\d{2}$/.test(j.reviewUntil||'')&&today<=j.reviewUntil&&(!j.deadline||today<=j.deadline);
export function groups(jobs,today,employer='',place=''){
 const by=new Map, seen=new Set; const n=norm(employer),p=norm(place);
 for(const j of jobs){if(!isCurrent(j,today)||seen.has(j.id)||!norm(j.employer))continue;seen.add(j.id);
  if(n&&!norm(j.employer).includes(n))continue;
  if(p&&norm(j.city)!==p&&norm(j.municipality+' kommun')!==p)continue;
  const key=norm(j.employer);if(!by.has(key))by.set(key,{name:j.employer,jobs:[]});by.get(key).jobs.push(j);
 }
 const cmp=(a,b)=>a.localeCompare(b,'sv');return [...by.values()].sort((a,b)=>cmp(a.name,b.name)).map(g=>({...g,jobs:g.jobs.sort((a,b)=>cmp(a.city||a.municipality,b.city||b.municipality)||cmp(a.title,b.title))}));
}
export function detailURL(id){return typeof id==='string'&&id.startsWith('direct:')&&id.length<110?'https://jobbdax.pages.dev/#annons/'+encodeURIComponent(id):null;}
export function stockholmDate(now=new Date()){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Stockholm',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);}
if(typeof document!=='undefined'){
 const data=JSON.parse(document.querySelector('#jd-directory-data').textContent); const name=document.querySelector('#employer'),place=document.querySelector('#place'),out=document.querySelector('#results'),status=document.querySelector('#status');
 function el(tag,text){const e=document.createElement(tag);if(text)e.textContent=text;return e;}
 function render(){const values=groups(data,stockholmDate(),name.value,place.value);out.replaceChildren();let count=0;
  for(const g of values){count+=g.jobs.length;const section=el('article');const heading=el('h2',g.name);section.append(heading,el('p',`${g.jobs.length} kontrollerade direktannonser`));const details=el('details');const sum=el('summary','Visa jobb hos '+g.name);details.append(sum);const list=el('ul');for(const j of g.jobs){const li=el('li');const a=el('a',j.title);const url=detailURL(j.id);if(url){a.href=url;a.target='_blank';a.rel='noopener noreferrer';}li.append(a,el('small',(j.city||j.municipality+' kommun')+' · '+(j.deadline?'Sök senast '+j.deadline:'Kontrollera sista datum i annonsen')));list.append(li);}details.append(list);section.append(details);out.append(section);}
  status.textContent=values.length+' arbetsgivarnamn · '+count+' aktuella direktannonser i urvalet';if(!values.length)out.append(el('p','Inga träffar i det här direkturvalet. Prova ett annat namn eller sök på hela JOBBDAX.'));
 }
 document.querySelector('#apply').addEventListener('click',render);document.querySelector('#reset').addEventListener('click',()=>{name.value='';place.value='';render();});for(const input of [name,place])input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();render();}});render();
}

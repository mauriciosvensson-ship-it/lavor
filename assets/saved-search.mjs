export const KEY='jobbdax:searches:review:v1';
export const MAX=10;
const hours=new Set(['','6YE1_gAC_R2G','947z_JGS_Uk2']),durations=new Set(['','a7uU_j21_mkL','9RGe_UxD_FZw','gJRb_akA_95y','Xj7x_7yZ_jEn','Sy9J_aRd_ALx','cAQ8_TpB_Tdv']),sorts=new Set(['relevance','pubdate-desc']);
const exactKeys=(v,k)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).sort().join('|')===k.slice().sort().join('|');
export function validate(raw,areas,groups){
 if(!exactKeys(raw,['q','places','national','municipal','filters'])||!exactKeys(raw.filters,['group','hours','duration','sort']))return null;
 const {q,places,national,municipal,filters}=raw;
 if(typeof q!=='string'||Array.from(q).length>100||/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(q)||typeof national!=='boolean'||typeof municipal!=='boolean'||!Array.isArray(places)||places.length>10||new Set(places).size!==places.length||places.some(p=>typeof p!=='string'||!areas.has(p))||national!==(places.length===0))return null;
 if(typeof filters.group!=='string'||(filters.group!==''&&!groups.has(filters.group))||!hours.has(filters.hours)||!durations.has(filters.duration)||!sorts.has(filters.sort))return null;
 const text=q.normalize('NFC').trim();if(!text&&national&&!filters.group&&!filters.hours&&!filters.duration&&!municipal)return null; // no unintentional global blank search
 return {q:text,places:[...places].sort((a,b)=>a.localeCompare(b,'sv')),national,municipal,filters:{group:filters.group,hours:filters.hours,duration:filters.duration,sort:filters.sort}};
}
const idOK=id=>typeof id==='string'&&/^[a-f0-9]{32}$/.test(id);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function createSavedSearches(storage,areas,groups,idFactory=()=>crypto.randomUUID().replaceAll('-','')){
 function read(){
  try{const t=storage.getItem(KEY);if(t===null)return {ok:true,items:[]};if(t.length>50000)return {ok:false,items:[],error:'invalid-storage'};
   const v=JSON.parse(t);if(!Array.isArray(v)||v.length>MAX)return {ok:false,items:[],error:'invalid-storage'};
   const ids=new Set(),items=[];for(const x of v){if(!exactKeys(x,['id','search'])||!idOK(x.id)||ids.has(x.id))return {ok:false,items:[],error:'invalid-storage'};ids.add(x.id);const s=validate(x.search,areas,groups);items.push({id:x.id,search:s,unavailable:!s})}return {ok:true,items,raw:v};
  }catch{return {ok:false,items:[],error:'storage-unavailable'}}
 }
 function write(values){try{storage.setItem(KEY,JSON.stringify(values));return true}catch{return false}}
 function save(raw){const s=validate(raw,areas,groups);if(!s)return {ok:false,error:'invalid-search'};const r=read();if(!r.ok)return r;const equal=r.items.find(x=>x.search&&same(x.search,s));if(equal)return {ok:true,duplicate:true,id:equal.id};if(r.items.length>=MAX)return {ok:false,error:'limit'};const id=idFactory();if(!idOK(id)||r.items.some(x=>x.id===id))return {ok:false,error:'id'};if(!write([...(r.raw??[]),{id,search:s}]))return {ok:false,error:'storage-unavailable'};return {ok:true,id}}
 function restore(id){const r=read();if(!r.ok)return {ok:false,error:r.error};const item=r.items.find(x=>x.id===id);if(!item?.search)return {ok:false,error:'unavailable-search'};return {ok:true,search:item.search};}
 function remove(id){const r=read();if(!r.ok)return {ok:false,error:r.error};if(!r.items.some(x=>x.id===id))return {ok:false,error:'not-found'};return write(r.raw.filter(x=>x.id!==id))?{ok:true}:{ok:false,error:'storage-unavailable'}}
 function clear(confirm){if(confirm!=='clear-local-searches')return {ok:false,error:'confirmation'};try{storage.removeItem(KEY);return {ok:true}}catch{return {ok:false,error:'storage-unavailable'}}}
 return {read,save,restore,remove,clear};
}

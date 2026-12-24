import {validateSelection,selectAlertCandidates} from './alert-policy.mjs';
const groups=new Map([['QKvX_v7r_PNL','Målare'],['Z6TY_xDf_Yup','Städare'],['hmaC_cfi_UKg','Supporttekniker, IT']]);
const places=new Map([['malmo',{municipality:'Malmö',town:'Malmö'}],['malmo-mun',{municipality:'Malmö'}],['lund',{municipality:'Lund',town:'Lund'}],['national',{national:true}]]);
const F='6YE1_gAC_R2G',P='947z_JGS_Uk2',M='QKvX_v7r_PNL',S='Z6TY_xDf_Yup',I='hmaC_cfi_UKg';
const job=(id,title,group,hours,city,municipality=city)=>({id:String(id),headline:title,occupation_group:{concept_id:group},working_hours_type:{concept_id:hours},workplace_address:{municipality,city},application_deadline:'2027-01-03T23:59:59',publication_date:'2026-12-24T08:00:00',webpage_url:'https://arbetsformedlingen.se/platsbanken/annonser/'+id});
// Fake identities never displayed as links or sent to network.
const fake=[job(100,'Målare · Malmö · Heltid',M,F,'Malmö'),job(101,'Städare · Malmö · Heltid',S,F,'Malmö'),job(102,'IT-support · Malmö · Deltid',I,P,'Malmö'),job(103,'Målare · Lund · Deltid',M,P,'Lund'),job(104,'Målare · Oxie · Heltid',M,F,'Oxie','Malmö')];
const e=id=>document.getElementById(id),keys=name=>[...document.querySelectorAll(`input[name="${name}"]:checked`)].map(x=>x.value);let state='draft',rev=0,selection=null;
const pick=()=>({groupIds:keys('group'),hours:keys('hours'),place:e('place').value,frequency:e('frequency').value,consent:e('consent').checked});
function show(text,rows=[]){e('status').textContent=text;e('jobs').replaceChildren(...rows.map(r=>{const el=document.createElement('li');el.textContent=r.title;return el}));e('pause').disabled=state!=='active'&&state!=='paused';e('pause').textContent=state==='paused'?'Aktivera testbevakning':'Pausa testbevakning';e('stop').disabled=state!=='active'&&state!=='paused';}
function render(){const r=String(rev),rows=selectAlertCandidates({selection,groups,places,feed:fake,direct:[],aliases:{},today:'2026-12-24',since:'2026-12-24',active:state==='active',revision:r,expectedRevision:r});show(`${rows.length} fiktiva träffar. Inga mejl skickas.`,rows);}
function dirty(){selection=null;state='draft';rev++;show('Dina val har ändrats. Testa de nya valen.');}
for(const el of document.querySelectorAll('input,select'))el.addEventListener('change',dirty);
e('preview').onclick=()=>{selection=validateSelection(pick(),groups,places);rev++;if(!selection){state='draft';show('Välj minst ett yrke, arbetstid, ort, intervall och samtycke.');}else{state='active';render();}e('status').focus();};
e('pause').onclick=()=>{rev++;if(state==='active'){state='paused';show('Testbevakningen är pausad. Inga träffar visas.');}else if(state==='paused'){state='active';render();}e('status').focus();};
e('stop').onclick=()=>{rev++;state='draft';selection=null;for(const el of document.querySelectorAll('input'))el.checked=false;for(const el of document.querySelectorAll('select'))el.selectedIndex=0;show('Testbevakningen är avslutad. Alla val är återställda.');e('status').focus();};

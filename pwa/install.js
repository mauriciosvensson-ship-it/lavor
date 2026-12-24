'use strict';
(()=>{
 const button=document.getElementById('jd-install-button'),guide=document.getElementById('jd-install-guide'),status=document.getElementById('jd-install-status');
 if(!button||!guide||!status)return;
 let installPrompt=null,installed=false;
 const show=text=>{status.textContent=text;status.hidden=false};
 const done=()=>{installed=true;installPrompt=null;button.hidden=true;show('JOBBDAX öppnas som webbapp på den här enheten.')};
 if(false)done();
 else{
  button.hidden=false;
  
 }
 window.addEventListener('appinstalled',done);
 button.addEventListener('click',async()=>{
  if(installed||button.disabled)return;
  if(!installPrompt){show('Följ guiden för din enhet nedan.');guide.scrollIntoView({block:'start'});return;}
  const event=installPrompt;installPrompt=null;button.disabled=true;
  try{
   await event.prompt();const choice=await event.userChoice;
   if(!installed&&choice?.outcome==='accepted'){button.hidden=true;show('Installationen valdes. Leta efter JOBBDAX-ikonen på din hemskärm.');return;}
   if(!installed){show('Du kan installera senare, eller följa guiden nedan.');guide.scrollIntoView({block:'start'});}
  }catch{if(!installed){show('Installationsrutan kunde inte öppnas. Följ guiden nedan.');guide.scrollIntoView({block:'start'});}}
  finally{button.disabled=false;}
 });
 
})();

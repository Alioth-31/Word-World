// Resolve the topmost visible layer once, for Back, Escape and the gesture preview.
(function(root){
 'use strict';
 const $=id=>document.getElementById(id);
 const layers=['wl-shell','pg-dialog','pg-extra'].map($);
 const sheet=$('navigation-sheet');
 function current(){
  return document.activeElement?.closest('dialog[open]')||
   [...document.querySelectorAll('dialog[open]')].at(-1)||layers.find(el=>!el.hidden);
 }
 function back(layer){
  if(layer.tagName==='DIALOG'){
   if(layer.dispatchEvent(new Event('cancel',{cancelable:true})))layer.close();
  }else{
   const control=layer.id==='wl-shell'?'wl-close':layer.id==='pg-dialog'?'pg-close':'pg-tools-back';
   $(control).click();
  }
 }
 root.addEventListener('keydown',event=>{
  if(event.defaultPrevented||event.key!=='Escape')return;
  const layer=current();
  if(!layer)return;
  event.preventDefault();
  if(!event.repeat)back(layer);
 });

 const cap=root.Capacitor;
 if(cap?.getPlatform?.()!=='android')return;
 const native=cap.Plugins?.WordWorldNavigation,app=cap.Plugins?.App;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let preview,surface;
 function restore(){
  if(surface){
   surface.classList.remove('predictive-back');
   surface.style.removeProperty('--back-x');
   surface.style.removeProperty('--back-scale');
  }
  preview=surface=null;
 }
 function gesture({phase,progress,right}){
  if(phase==='start'){
   restore();
   preview=current();
   if(!preview||motion.matches)return;
   const nested=preview===sheet&&(!$('sheet-back').hidden||!$('library-results').hidden);
   surface=nested?$('sheet-content'):preview;
   surface.classList.add('predictive-back');
  }
  if(phase==='start'||phase==='progress'){
   if(!surface)return;
   const amount=Math.min(1,Math.max(0,progress||0));
   surface.style.setProperty('--back-x',((right?-1:1)*amount*22)+'px');
   surface.style.setProperty('--back-scale',String(1-amount*.035));
   return;
  }
  const layer=current();
  const commit=phase==='commit'&&layer&&(!preview||preview===layer);
  restore();
  if(commit)back(layer);
 }
 async function mount(){
  if(!native?.setActive)throw new Error('Back gestures unavailable');
  await native.addListener('backGesture',gesture);
  let enabled;
  function sync(){
   const active=!!current();
   if(enabled===active)return;
   enabled=active;
   native.setActive({active}).catch(()=>{enabled=undefined;});
  }
  const observer=new MutationObserver(sync);
  observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  for(const element of layers)observer.observe(element,{attributes:true,attributeFilter:['hidden','open'],subtree:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)restore();else sync();});
  sync();
 }
 mount().catch(()=>{
  // Older native shells still expose the Capacitor backButton event.
  app?.addListener?.('backButton',()=>{
   const layer=current();
   if(layer)back(layer);
   else app.minimizeApp?.();
  });
  app?.toggleBackButtonHandler?.({enabled:true});
 });
})(window);

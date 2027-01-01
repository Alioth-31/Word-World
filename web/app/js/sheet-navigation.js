(function(root){'use strict';
 root.WordWorldSheets={mount({navigate,view,overview}){
  const $=id=>document.getElementById(id),dialog=$('navigation-sheet'),body=$('sheet-content'),chrome=dialog.querySelector('.sheet-chrome'),title=$('sheet-title'),back=$('sheet-back'),tabs=$('sheet-profile-tabs'),records=$('sheet-records-tab'),settings=$('sheet-settings-tab'),grab=$('sheet-grabber'),launchers=[...document.querySelectorAll('.sheet-launchers [data-view]')];
  const nav=$('nav-today').parentElement,home=nav.parentElement;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');let opener=null,closing=null,drag=null,suppressGrabClick=false;
  $('nav-today').onclick=()=>{
   if(dialog.open)navigate('today');
   else home.scrollTo({top:0,behavior:reduced.matches?'auto':'smooth'});
  };
  function header(){const v=view(),profile=v==='profile',setting=profile&&!$('my-settings-panel').hidden,roadmap=profile&&!$('my-roadmap-panel').hidden,sub=profile&&!$('my-subpage').hidden&&!setting;title.textContent=sub?$('my-subpage-title').textContent.replace('学习分析','学习记录'):profile?'我的':'词书与真题';back.hidden=!sub;tabs.hidden=!profile;records.setAttribute('aria-pressed',String(!setting&&!roadmap));settings.setAttribute('aria-pressed',String(setting||roadmap));}
  function switchProfile(setting){
   if(setting)$('my-settings').click();else overview();
   header();
   body.scrollTop=0;
  }
  records.onclick=()=>switchProfile(false);settings.onclick=()=>switchProfile(true);
  function restore(){if(opener?.isConnected&&!opener.closest('[hidden]'))opener.focus({preventScroll:true});opener=null;}
  function sync(v,previous){
   clearTimeout(closing);
   closing=null;
   dialog.classList.remove('sheet-closing');
   dialog.style.removeProperty('--sheet-drag');
   const current=launchers.find(b=>b.dataset.view===v)||$('nav-today');
   for(const b of nav.querySelectorAll('button')){
    if(b===current)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
    if(b.dataset.view)b.setAttribute('aria-expanded',String(b===current));
   }
   if(v==='today'){
    if(dialog.open){
     dialog.close();
     home.append(nav);
     document.documentElement.classList.remove('sheet-open');
     restore();
    }
    return;
   }
   header();
   // Only dialog descendants remain interactive while a native modal is open.
   if(!dialog.open){
    dialog.append(nav);
    dialog.showModal();
    document.documentElement.classList.add('sheet-open');
   }
   opener=current;
   if(v!==previous){
    body.scrollTop=0;
    title.focus({preventScroll:true});
   }
  }
  function dismiss(){if(!dialog.open||closing!==null)return;dialog.classList.add('sheet-closing');if(reduced.matches){navigate('today');return;}closing=setTimeout(()=>{closing=null;navigate('today');},220);}
  grab.onclick=()=>{if(!drag&&!suppressGrabClick)dismiss();};back.onclick=()=>{if(!$('my-roadmap-panel').hidden&&!$('roadmap-form').hidden){$('roadmap-cancel').click();$('roadmap-edit').focus();return;}if(!$('my-roadmap-panel').hidden){$('my-back').click();if(view()==='profile')switchProfile(true);}else switchProfile(false);if(dialog.open)title.focus({preventScroll:true});};
  dialog.addEventListener('cancel',event=>{
   event.preventDefault();
   if(closing!==null)return;
   if(view()==='library'){
    if($('sort-panel').open){$('sort-panel').open=false;return;}
    if(!$('library-results').hidden){$('library-back').click();return;}
   }else if(view()==='profile'){
    if(!back.hidden){back.click();return;}
    if(!$('my-settings-panel').hidden){switchProfile(false);return;}
   }
   dismiss();
  });
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();}});
  chrome.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('#sheet-back,#sheet-profile-tabs'))return;suppressGrabClick=false;drag={id:e.pointerId,y:e.clientY,t:performance.now(),dy:0};(e.target.closest('#sheet-grabber')||chrome).setPointerCapture(e.pointerId);});
  chrome.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;drag.dy=Math.max(0,e.clientY-drag.y);if(drag.dy>5){dialog.classList.add('sheet-dragging');dialog.style.setProperty('--sheet-drag',drag.dy+'px');}});
  function end(e,cancelled){if(!drag||e.pointerId!==drag.id)return;const {dy,t}=drag;suppressGrabClick=dy>5;drag=null;dialog.classList.remove('sheet-dragging');if(!cancelled&&(dy>100||(dy>40&&dy/Math.max(1,performance.now()-t)>.55))){dismiss();}else dialog.style.removeProperty('--sheet-drag');}
  chrome.addEventListener('pointerup',e=>end(e,false));chrome.addEventListener('pointercancel',e=>end(e,true));
  new MutationObserver(()=>{if(dialog.open)header();}).observe($('my-subpage'),{attributes:true,attributeFilter:['hidden']});new MutationObserver(()=>{if(dialog.open)header();}).observe($('my-subpage-title'),{childList:true});
  return {sync};
 }};
})(window);

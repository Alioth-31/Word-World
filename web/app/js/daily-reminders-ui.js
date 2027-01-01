(function(root) {
 'use strict';
 function mount(settings,read,restoreSettings) {
  const cap=root.Capacitor;
  const native=cap?.getPlatform?.()==='android'?cap.Plugins?.WordWorldReminders:null;
  if(!native)return {sync:()=>{}};
  const entry=document.createElement('button');
  entry.id='reminder-open';
  entry.type='button';
  entry.setAttribute('aria-haspopup','dialog');
  entry.setAttribute('aria-controls','reminder-dialog');
  const bell='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 10a7 7 0 0 1 14 0v3l2 4H3l2-4zM10 20a2.5 2.5 0 0 0 4 0"/></svg>';
  entry.innerHTML='<span class="system-icon">'+bell+'</span><span><strong>每日学习提醒</strong><small id="reminder-summary">查看通知设置</small></span>';
  settings.insertBefore(entry,settings.querySelector('details'));
  const dialog=document.createElement('dialog');
  dialog.className='system-sheet';
  dialog.id='reminder-dialog';
  dialog.setAttribute('aria-labelledby','reminder-title');
  dialog.innerHTML=`
   <header><span class="system-icon">${bell}</span><h2 id="reminder-title">每日学习提醒</h2>
    <button class="system-close" type="button" aria-label="关闭提醒设置">×</button>
   </header>
   <form novalidate>
    <label class="reminder-main"><span>启用每日提醒<small>当天任务完成后自动跳过</small></span>
     <input type="checkbox" id="reminder-enabled" role="switch" aria-label="启用每日任务提醒">
    </label>
    <div class="reminder-time">
     <div class="reminder-clock">
      <input type="text" id="reminder-hour" inputmode="numeric" maxlength="2" aria-label="小时" enterkeyhint="next" aria-describedby="reminder-next" autocomplete="off">
      <span aria-hidden="true">:</span>
      <input type="text" id="reminder-minute" inputmode="numeric" maxlength="2" aria-label="分钟" enterkeyhint="done" aria-describedby="reminder-next" autocomplete="off">
     </div>
     <div class="reminder-presets" role="group" aria-label="常用时间">
      <button type="button" data-minute="480">早上 8 点</button>
      <button type="button" data-minute="750">午休 12:30</button>
      <button type="button" data-minute="1200">晚上 8 点</button>
     </div>
    </div>
    <p class="reminder-next" id="reminder-next"></p>
    <div class="reminder-links">
     <button id="reminder-system" type="button">系统通知设置</button>
     <button id="reminder-preview" type="button">发送测试通知</button>
    </div>
    <p class="system-status" role="status"></p>
    <button type="submit" class="system-primary">保存提醒</button>
   </form>`;
  document.body.append(dialog);
  const find=selector=>dialog.querySelector(selector);
  const enabled=find('#reminder-enabled'),hour=find('#reminder-hour'),minute=find('#reminder-minute');
  const form=find('form'),close=find('.system-close'),status=find('[role=status]');
  const preview=find('#reminder-preview'),system=find('#reminder-system');
  const presets=dialog.querySelectorAll('[data-minute]');
  const pad=n=>String(n).padStart(2,'0');
  const format=n=>pad(Math.floor(n/60))+':'+pad(n%60);
  let saved,previous,snapshot,busy=false,sequence=0;
  function valid(field,max){
   return /^\d{1,2}$/.test(field.value)&&Number(field.value)<=max;
  }
  function selected(){
   return valid(hour,23)&&valid(minute,59)?Number(hour.value)*60+Number(minute.value):null;
  }
  function message(text,warning=false){
   status.classList.toggle('warning',warning);
   status.textContent=text;
  }
  function permissionMessage(value){
   message(value.allowed?'系统通知已开启。':'系统通知已关闭，请在系统设置中允许通知。',!value.allowed);
  }
  function describe(value){
   const time=format(value.minute);
   if(!value.enabled)return '未开启 · '+time;
   if(!value.allowed)return '通知受限 · 前往系统设置';
   if(value.completed)return '今日已完成 · 明天 '+time;
   if(value.scheduled&&value.scheduled!==snapshot?.day)return '明天 '+time+' 提醒';
   return '每天 '+time;
  }
  function paint(){
   const n=selected(),next=find('.reminder-next');
   for(const button of presets)button.setAttribute('aria-pressed',String(Number(button.dataset.minute)===n));
   preview.disabled=busy||!saved?.allowed;
   const restricted=!!saved&&!saved.allowed&&enabled.checked;
   system.classList.toggle('restricted',restricted);
   next.classList.toggle('warning',n===null);
   if(n===null)next.textContent='请输入 00:00 到 23:59 之间的时间。';
   else if(!enabled.checked)next.textContent='关闭后不会收到每日学习通知。';
   else{
    const changed=!saved.enabled||n!==saved.minute;
    if(restricted){
     next.textContent=status.textContent?'':changed&&!saved.enabled?'保存时将申请通知权限。':'请在系统设置中允许通知。';
     return;
    }
    const now=new Date();
    const tomorrow=snapshot?.completed||saved.sentToday||n<=now.getHours()*60+now.getMinutes()||
      (saved.enabled&&n===saved.minute&&saved.scheduled&&saved.scheduled!==snapshot?.day);
    next.textContent=(changed?'保存后预计':'下次预计')+(tomorrow?'明天 ':'今天 ')+format(n)+' 提醒，系统省电时可能稍晚。';
   }
  }
  function edited(){
   message('');
   hour.setAttribute('aria-invalid',String(!valid(hour,23)));
   minute.setAttribute('aria-invalid',String(!valid(minute,59)));
   paint();
  }
  function setTime(n){
   hour.value=pad(Math.floor(n/60));
   minute.value=pad(n%60);
   edited();
  }
  function present(value){
   if(dialog.open&&saved&&value.allowed!==saved.allowed&&!busy){
    permissionMessage(value);
   }
   saved=value;
   document.getElementById('reminder-summary').textContent=describe(value);
   if(dialog.open)paint();
  }
  async function refresh(){
   const seq=++sequence;
   try{
    const value=await native.status();
    // Restoring the form can race the initial status check on a cold start.
    if(seq===sequence||!saved)present(value);
   }catch{
    if(seq===sequence)document.getElementById('reminder-summary').textContent='暂时无法读取设置，点按重试';
   }
  }
  function sync(value=read()){
   snapshot=value;
   const key=value.day+'/'+value.completed+'/'+value.focus;
   if(key===previous)return;
   previous=key;
   native.setCompleted(value).then(refresh).catch(()=>{if(previous===key)previous=undefined;});
  }
  async function open(draft){
   if(dialog.open||entry.disabled)return;
   entry.disabled=true;
   await refresh();
   entry.disabled=false;
   if(!saved||!settings.getClientRects().length)return;
   enabled.checked=saved.enabled;
   setTime(saved.minute);
   if(draft){
    enabled.checked=draft.enabled;
    hour.value=draft.hour;
    minute.value=draft.minute;
    edited();
    permissionMessage(saved);
    paint();
   }
   dialog.showModal();
   dialog.scrollTop=0;
  }
  entry.onclick=()=>open();
  // Android can recreate the activity when notification permission is revoked in Settings.
  // Restore the unfinished form only for that activity result, never on ordinary launches.
  Promise.resolve(cap.Plugins?.App?.addListener?.('appRestoredResult',result=>{
   if(result.pluginId!=='WordWorldReminders'||result.methodName!=='openSettings'||!result.success)return;
   const draft=result.data;
   if(typeof draft?.enabled!=='boolean'||![draft.hour,draft.minute].every(v=>typeof v==='string'&&v.length<=2))return;
   if(restoreSettings())open(draft);
  })).catch(()=>{});
  enabled.onchange=edited;
  for(const field of [hour,minute]){
   field.onfocus=()=>field.select();
   field.oninput=edited;
   field.onblur=()=>{if(/^\d$/.test(field.value))field.value=pad(field.value);};
  }
  hour.onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();minute.focus();}};
  for(const button of presets)button.onclick=()=>setTime(Number(button.dataset.minute));
  close.onclick=()=>{if(!busy)dialog.close();};
  dialog.oncancel=event=>{if(busy)event.preventDefault();};
  system.onclick=async()=>{
   system.disabled=true;
   try{await native.openSettings({enabled:enabled.checked,hour:hour.value,minute:minute.value});}
   catch{message('请在 Android 设置里查找 Word World 的通知权限。',true);}
   finally{system.disabled=false;}
  };
  preview.onclick=async()=>{
   preview.disabled=true;
   try{await native.preview();message('请查看通知栏。测试通知不会改变每日计划。');}
   catch{message('通知发送失败，请检查系统通知权限。',true);}
   finally{await refresh();paint();}
  };
  form.onsubmit=async event=>{
   event.preventDefault();
   if(busy)return;
   const n=selected();
   if(n===null){edited();(valid(hour,23)?minute:hour).focus();return;}
   busy=true;
   form.inert=close.disabled=true;
   message('正在保存…');
   try{
    const value=await native.configure({enabled:enabled.checked,minute:n});
    sequence++;
    present(value);
    if(value.enabled&&!value.allowed)message('已保存时间，需在系统中允许通知。',true);
    else dialog.close();
   }catch{message('设置未保存，请重试。',true);}
   finally{busy=false;form.inert=close.disabled=false;paint();}
  };
  function resume(){
   if(busy)return;
   previous=undefined;
   sync();
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)sync();else resume();});
  Promise.resolve(cap.Plugins?.App?.addListener?.('appStateChange',({isActive})=>{
   if(isActive)resume();
  })).catch(()=>{});
  resume();
  return {sync};
 }
 root.WordWorldDailyReminders={mount};
})(window);

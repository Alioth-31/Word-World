(function(root){
 'use strict';
 const T=root.WordWorldBackTranslation, library=root.WordWorldExamLibrary;
 const $=id=>document.getElementById(id);
 const audio=root.WordWorldPronunciation;
 function mount({body,header,open,node,btn,read,day,wordsOn,word,examInfo,saveEntry}){
  const catalog=T.createCatalog(library,root.WordWorldBackTranslationPhrases,root.WordWorldTranslationGuides);
  const rows=()=>read().backTranslation||{};
  let tab='short',year=library.years[0],topic=catalog.topics.keys().next().value,selected=0,term='',screen,active,draft;
  let viaArchive=false,historyScroll=null,shownDay;
  let filter='all',historyLimit=12;
  let busy=false,dirty=false,timer,revision=0,status;
  let changeIndex,previous=false,returnY=0,notebook=null;
  const names={short:'阅读短句',exam:'翻译真题',today:'今日所学',saved:'我的收藏'};
  const small=text=>node('p',text,'bt-hint');
  const section=()=>node('section',null,'bt-card');
  function action(text,id,fn,style='bt-primary'){
   const button=btn(text,fn,style);
   button.id='bt-'+id;
   return button;
  }
  function summary(){
   const {due,pending,scheduled,done}=T.totals(rows(),day());
   return due?due+' 句待回译':pending?pending+' 句进行中':scheduled?scheduled+' 句已安排回译':
    done?'已完成 '+done+' 句 · 再练一句':catalog.curated.size+' 句阅读短句 · '+catalog.byId.size+' 句翻译真题';
  }
  function title(item,hideTerm=false){
   if(item.topic)return item.year+' 年阅读 · '+item.topic;
   if(item.term&&hideTerm)return item.year+' 年真题 · 词汇例句';
   return item.term?item.term+' · '+item.year+' 年真题':item.year+' 年 '+(item.year>=2010?'英语一':'统考英语')+' · 第 '+item.number+' 题';
  }
  function label(row){
   if(row.due)return row.due>day()?row.due.slice(5).replace('-',' 月 ')+' 日回译':'待回译';
   return {read:'继续中译',recall:'继续回译',compare:'继续对照',done:'已完成'}[row.stage];
  }
  function page(mode,text,step=0){
   screen=mode;
   shownDay=day();
   header('回译训练',step/3*100);
   body.dataset.mode='translation';
   body.dataset.translation=mode;
   body.classList.remove('paper-large');
   const exit=mode==='drill'?(notebook?'返回笔记':'返回对照表达'):mode==='hub'?'退出回译训练':mode==='history'&&viaArchive?'返回学习记录':mode==='study'&&historyScroll!==null?'返回回译记录':'返回回译训练';
   $('pg-close').setAttribute('aria-label',exit);
   const head=node('div',null,'bt-head');
   const heading=node('h2',text);
   heading.tabIndex=-1;
   head.append(heading);
   if(step){
    const rail=node('div',null,'bt-steps');
    rail.setAttribute('aria-label','第 '+step+' 步，共 3 步');
    ['中译','回译','对照'].forEach((name,i)=>{
     const tag=node('span',name);
     if(i+1===step)tag.setAttribute('aria-current','step');
     rail.append(tag);
    });
    head.append(rail);
   }
   body.append(head);
   open();
   window.scrollTo(0,0);
   heading.focus({preventScroll:true});
   return head;
  }
  function info(line,error=false){
   status.classList.toggle('bt-error',error);
   status.textContent=line;
  }
  function newStatus(){
   status=node('div',null,'bt-hint');
   status.id='bt-status';
   status.setAttribute('role','status');
   return status;
  }
  // A pending keystroke may finish after a different transition. Only the
  // latest revision can acknowledge a save or advance to another screen.
  async function persist(value,after,id=active.id){
   if(busy)return;
   clearTimeout(timer);
   const request=++revision;
   if(after)busy=body.inert=true;
   const next=value&&{...value,day:day(),updated:Date.now()};
   let ok=false;
   try{ok=await saveEntry(id,next);}
   finally{if(after)busy=body.inert=false;}
   if(request!==revision)return;
   if(!ok){
    info('未能保存。请检查存储空间或其他页面的更改。',true);
    const again=btn('重试保存',()=>persist(value,after,id),'bt-secondary');
    const controls=node('div',null,'bt-saving-actions');
    controls.append(again);
    if(dirty){
     const discard=btn('放弃未存修改',()=>{
      controls.replaceChildren(btn('保留草稿',()=>controls.replaceChildren(again,discard),'bt-link'),
       btn('确认放弃',()=>{revision++;clearTimeout(timer);dirty=false;returnFromStudy();},'bt-danger'));
     },'bt-link');
     controls.append(discard);
    }
    status.append(controls);
    status.scrollIntoView({block:'center'});
    return;
   }
   dirty=false;
   // Editing another stage must not mutate the copy owned by the last save.
   if(after)after(next&&{...next});
   else info('草稿已保存');
  }
  function flush(){
   if(dirty&&!busy)persist(draft);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();});
  root.addEventListener('pagehide',flush);
  root.addEventListener('resize',()=>{
   const field=document.activeElement;
   if(field?.id!=='bt-en'&&field?.id!=='bt-zh')return;
   const button=$(field.id==='bt-en'?'bt-compare':'bt-translate');
   if(!button||innerHeight<field.offsetHeight+button.offsetHeight+125)return;
   const overlap=button.getBoundingClientRect().bottom-innerHeight+12;
   if(overlap>0)window.scrollBy(0,overlap);
  });
  function input(field,caption,placeholder){
   const box=node('label',null,'bt-input');
   const line=node('span',null,'bt-field-line'),count=node('span');
   count.setAttribute('aria-hidden','true');
   line.append(node('strong',caption),count);
   const area=node('textarea');
   area.id='bt-'+field;
   area.value=draft[field];
   area.placeholder=placeholder;
   area.rows=field==='en'?5:field==='zh'?4:2;
   area.lang=field==='en'?'en':'zh-CN';
   area.setAttribute('aria-label',caption);
   area.maxLength=T.limits[field];
   area.spellcheck=false;
   area.autocomplete='off';
   area.setAttribute('autocorrect','off');
   function measure(){
    const value=area.value.trim();
    count.textContent=field==='en'?(value.match(/[a-z0-9]+(?:['’-][a-z0-9]+)*/gi)||[]).length+' 词':
     area.value.length+' / '+area.maxLength;
   }
   measure();
   area.oninput=()=>{
    measure();
    draft[field]=area.value;
    if(field==='en')draft.due='';
    if(field==='note'&&active.phrase)$('bt-keep').textContent=draft.note.includes(active.phrase)?'已加入笔记':'记到笔记';
    dirty=true;
    revision++;
    info('');
    clearTimeout(timer);
    timer=setTimeout(flush,400);
   };
   box.append(line,area);
   return box;
  }
  function browse(message){
   active=draft=null;
   const head=page('hub','选一句练习');
   const list=T.records(rows(),day());
   if(list.length)head.append(action('我的记录','records',showRecords,'bt-link'));
   if(message)body.append(node('p',message,'bt-message'));
   const pending=list.find(([id,r])=>r.stage!=='done'&&catalog.resolve(id,r.term));
   const hero=pending?action('','resume',()=>start(catalog.resolve(pending[0],pending[1].term)),'bt-hero'):node('section',null,'bt-hero');
   const copy=node('div');
   if(pending){
    const [id,row]=pending;
    const item=catalog.resolve(id,row.term);
    const counts=T.totals(rows(),day());
    copy.append(node('small',counts.due?'今日到期 · '+counts.due+' 句':row.due?'已安排 · 可提前练习':'上次进度已保存'),
     node('strong',label(row)+' ›'),node('span',title(item,row.stage==='recall')));
   }else{
    const finished=list.filter(([,row])=>row.stage==='done').length;
    copy.append(node('small',finished?'已完成 '+finished+' 句':'英语一 · 真题精练'),
     node('strong','先理解，再回译'),node('span','凭中文还原英文，对照原句。'));
   }
   hero.append(copy,$('bt-art').content.cloneNode(true));
   body.append(hero);
   const menu=node('div',null,'bt-tabs');
   const selection=section();
   selection.classList.add('bt-picker');
   const sets=root.WordWorldReading.collections({read,day,wordsOn,word,examInfo});
   menu.setAttribute('role','group');
   menu.setAttribute('aria-label','句子来源');
   for(const [key,name] of Object.entries(names)){
    const option=action(name,'tab-'+key,()=>{tab=key;selected=0;populate();},'bt-tab');
    menu.append(option);
   }
   body.append(menu,selection,newStatus());
   function populate(){
    info('');
    for(const el of menu.children)el.setAttribute('aria-pressed',String(el.id==='bt-tab-'+tab));
    selection.replaceChildren();
    const byYear=tab==='exam',byTopic=tab==='short';
    const list=byYear?[...catalog.byYear.keys()]:byTopic?[...catalog.topics.keys()]:sets.find(s=>s.id===tab)?.ids||[];
    if(!list.length){
     selection.append(small(tab==='today'?'今天学过或复习过、且有真题原句的词会出现在这里。':'收藏带真题原句的词，就能在这里用它们练回译。'));
     return;
    }
    const select=node('select');
    select.id='bt-source';
    select.setAttribute('aria-label',byYear?'选择试卷年份':byTopic?'选择表达主题':'选择单词');
    for(const v of list){
     const text=byYear?v+' 年 '+(v>=2010?'英语一':'统考英语'):byTopic?v+' · '+catalog.topics.get(v).length+' 句':v;
     select.add(new Option(text,v));
    }
    if(byYear)select.value=String(year);
    else if(byTopic)select.value=topic;
    else if(list.includes(term))select.value=term;
    select.onchange=()=>{
     if(byYear)year=Number(select.value);
     else if(byTopic)topic=select.value;
     else term=select.value;
     selected=0;
     choose();
    };
    const details=node('div',null,'bt-selection');
    selection.append(select,details);
    function choose(manual=false){
     const items=byYear?catalog.byYear.get(year):byTopic?catalog.topics.get(topic):
      library.references(select.value).map((_,i)=>catalog.fromWord(select.value,i)).filter(Boolean);
     if(!items.length){details.replaceChildren(small('这组暂无可用的真题原句。'));return;}
     selected=Math.min(selected,items.length-1);
     if(!manual&&rows()[items[selected].id]){
      const available=items.findIndex(entry=>!rows()[entry.id]);
      if(available!==-1)selected=available;
     }
     const item=items[selected],row=rows()[item.id];
     const choices=node('div',null,'bt-choices');
     const rowHead=node('div',null,'bt-field-line');
     const count=node('span','已完成 '+items.filter(entry=>rows()[entry.id]?.stage==='done').length+' / '+items.length);
     count.id='bt-topic-count';
     rowHead.append(node('strong',byYear?'选择题号':'选择例句'),count);
     for(const [i,entry] of items.entries()){
      const control=btn(String(entry.number||i+1),()=>{selected=i;choose(true);},'bt-choice');
      const prior=rows()[entry.id];
      control.setAttribute('aria-label',(entry.number?'第 '+entry.number+' 题':'例句 '+(i+1))+(prior?'，'+label(prior):''));
      control.setAttribute('aria-pressed',String(i===selected));
      control.classList.toggle('bt-finished',rows()[entry.id]?.stage==='done');
      choices.append(control);
     }
     const kicker=item.number?'第 '+item.number+' 题':'例句 '+(selected+1)+' · '+item.year+' 年真题';
     const detail=node('div',null,'bt-facts');
     detail.append(node('span',kicker),node('span',item.en.split(/\s+/).length+' 词'),
      node('span',item.chunks?item.chunks.length+' 个意群':item.phrase?'重点表达':'自写中文'));
     details.replaceChildren(rowHead,choices,detail);
     const pick=choices.children[selected];
     choices.scrollLeft=pick.offsetLeft-(choices.clientWidth-pick.offsetWidth)/2;
     const labelForRow=row?.stage==='done'?'查看对照':row?.due>day()?'提前回译':row?label(row):'先译成中文';
     details.append(action(labelForRow,'read',()=>start(item)));
     if(manual)pick.focus({preventScroll:true});
     if(item.zh&&!row)details.append(action('看参考译文，直接回译','direct',()=>start(item,true),'bt-secondary'));
    }
    choose();
   }
   populate();
   body.append(small('可以留到明天再回译。这里的练习单独记录，不改变词卡复习时间和真题成绩。'));
  }
  function history(){
   page('history','我的回译');
   const list=T.records(rows(),day());
   const options=node('div',null,'bt-tabs');
   options.setAttribute('role','group');
   options.setAttribute('aria-label','筛选回译记录');
   const filters={
    all:['全部',()=>true],
    pending:['待练',r=>r.stage!=='done'],
    done:['完成',r=>r.stage==='done'],
    notes:['笔记',r=>r.note.trim().length>0]
   };
   for(const [key,[name]] of Object.entries(filters)){
    const button=action(name,'filter-'+key,()=>{
     filter=key;
     historyLimit=12;
     history();
     $('bt-filter-'+key).focus({preventScroll:true});
    },'bt-tab');
    button.setAttribute('aria-pressed',String(key===filter));
    options.append(button);
   }
   const entries=list.filter(([,row])=>filters[filter][1](row));
   body.append(options,newStatus());
   if(filter==='notes'){
    const practice=entries.filter(([id,row])=>['compare','done'].includes(row.stage)&&catalog.resolve(id,row.term)?.phrase);
    if(practice.length)body.append(action('遮住重点表达练习 · '+practice.length+' 句','note-practice',()=>{
     returnY=window.scrollY;
     notebook={practice,index:0};
     drill();
    }));
   }
   if(!entries.length)body.append(small(filter==='notes'?'在对照页记下的表达和笔记会出现在这里。':'当前分类没有回译记录。'));
   for(const [id,row] of entries.slice(0,historyLimit)){
    const item=catalog.resolve(id,row.term);
    const block=section();
    block.classList.add('bt-record');
    const enter=btn('',()=>start(item),'bt-history-item');
    enter.disabled=!item;
    enter.append(node('strong',item?title(item,row.stage==='recall'):'此原句已更新'),node('span',label(row)));
    const line=row.reference?item?.zh:row.zh;
    block.append(enter,small(line||'译文待补充'));
    if(row.note.trim()){
     const note=disclosure('表达笔记',row.note);
     note.open=filter==='notes';
     block.append(note);
    }
    const actions=node('div',null,'bt-delete');
    const remove=btn('移除记录',()=>{
     actions.replaceChildren(small('同时清除此句的草稿和笔记？'),
      btn('取消',()=>actions.replaceChildren(remove),'bt-link'),
      btn('确认移除',()=>persist(null,()=>Object.keys(rows()).length?history():browse('已移除这一句。'),id),'bt-danger'));
    },'bt-link');
    actions.append(remove);
    block.append(actions);
    body.append(block);
   }
   if(historyLimit<entries.length){
    body.append(action('显示更多 · 还有 '+(entries.length-historyLimit)+' 句','more',()=>{
     const y=window.scrollY;
     historyLimit+=12;
     history();
     window.scrollTo(0,y);
    },'bt-secondary'));
   }
  }
  function showRecords(){
   filter='all';
   historyLimit=12;
   history();
  }
  function start(item,direct=false){
   if(busy)return;
   changeIndex=null;
   previous=false;
   historyScroll=screen==='history'?window.scrollY:null;
   active=item;
   draft={...(rows()[item.id]||T.blank(item))};
   if(direct)move('reference');
   else study();
  }
  function move(which){
   const today=day();
   const next=T.advance(active,draft,which,today,root.WordWorldRoadmap.add(today,1));
   if(!next){
    const en=which==='compare';
    info(en?'先写下你的英文，再对照原文。':'请先用中文写出句意。',true);
    $(en?'bt-en':'bt-zh')?.focus();
    return;
   }
   persist(next,saved=>{
    if(which==='complete'||which==='postpone'||which==='schedule'){
     const groups=tab==='short'?catalog.topics:tab==='exam'?catalog.byYear:null;
     if(groups){
      const untried=entry=>!rows()[entry.id];
      const current=tab==='short'?topic:year;
      const key=groups.get(current).some(untried)?current:[...groups.keys()].find(k=>groups.get(k).some(untried));
      if(key!==undefined){
       if(tab==='short')topic=key;else year=key;
       selected=groups.get(key).findIndex(untried);
      }
     }
     browse(which==='complete'?'本句已完成，可在「我的记录」重看对照。':'已留到明天，届时从这里继续回译。');
    }else{
     changeIndex=null;
     previous=false;
     draft=saved;
     study();
    }
   });
  }
  function panel(caption,text,english=false){
   const block=section(),content=node('p',text,english?'bt-english':'bt-chinese');
   if(english)content.lang='en';
   block.append(node('strong',caption),content);
   return block;
  }
  function disclosure(caption,text,english=false){
   const block=node('details',null,'bt-more'),line=node('p',text,english?'bt-english':'bt-chinese');
   if(english)line.lang='en';
   block.append(node('summary',caption),line);
   return block;
  }
  function originalTools(block){
   block.append(audio.controls({example:active.en,exampleLabel:'朗读原句'}));
   if(active.context){
    const details=disclosure('查看上下文',active.context,true);
    const i=active.context.indexOf(active.en);
    if(i>=0)details.querySelector('p').replaceChildren(active.context.slice(0,i),node('mark',active.en),active.context.slice(i+active.en.length));
    block.append(details);
   }
  }
  function sourcePanel(){
   const origin=panel('真题原文',active.en,true);
   const tools=node('div',null,'bt-source-tools');
   originalTools(tools);
   origin.append(tools);
   if(!active.chunks)return origin;
   const text=origin.querySelector('p');
   const bar=node('div',null,'bt-field-line');
   const controls=node('div',null,'bt-chunk-tools');
   const hidden=new Set();
   function paint(){
    mask.textContent=hidden.size?'全部显示':'全部遮住';
    hint.textContent=hidden.size?'轻点遮住的部分，逐段核对。':'轻点任一意群，遮住后试着复述。';
    if(hidden.size){
     audio.stop();
     tools.remove();
    }else if(!tools.parentElement)origin.append(tools);
    for(const [i,part] of [...text.children].entries()){
     const masked=hidden.has(i);
     part.textContent=masked?'点击揭开':active.chunks[i];
     part.setAttribute('aria-label','意群 '+(i+1)+(masked?'，点击揭开':'，'+active.chunks[i]+'，点击遮住'));
     part.setAttribute('aria-pressed',String(masked));
     part.lang=masked?'zh-CN':'en';
    }
   }
   const hint=small('');
   const mask=action('全部遮住','mask',()=>{
    if(hidden.size)hidden.clear();
    else active.chunks.forEach((_,i)=>hidden.add(i));
    paint();
   },'bt-link');
   controls.append(hint,mask);
   const toggle=action('分意群读','chunk',()=>{
    const split=toggle.getAttribute('aria-pressed')!=='true';
    toggle.setAttribute('aria-pressed',String(split));
    toggle.textContent=split?'合为整句':'分意群读';
    text.classList.toggle('bt-segmented',split);
    hidden.clear();
    if(split){
     text.before(controls);
     text.replaceChildren(...active.chunks.map((chunk,i)=>btn(chunk,()=>{
      if(hidden.has(i))hidden.delete(i);else hidden.add(i);
      paint();
     },'bt-chunk')));
    }else{
     controls.remove();
     text.textContent=active.en;
    }
    paint();
   },'bt-link');
   toggle.setAttribute('aria-pressed','false');
   bar.append(origin.firstElementChild,toggle);
   origin.prepend(bar);
   return origin;
  }
  function saveExpression(){
   const area=$('bt-note');
   if(area.value.includes(active.phrase))return;
   const text=[area.value.trim(),active.phrase].filter(Boolean).join('\n');
   if(text.length>area.maxLength){
    info('笔记已满，整理后再添加。',true);
    area.focus();
    return;
   }
   area.value=text;
   area.dispatchEvent(new Event('input'));
  }
  function practiceExpression(){
   returnY=window.scrollY;
   if(dirty)persist(draft,saved=>{draft=saved;drill();});
   else drill();
  }
  function drill(){
   if(notebook){
    const [id,row]=notebook.practice[notebook.index];
    active=catalog.resolve(id,row.term);
    draft={...row};
   }
   const {before,target,after}=T.cloze(active);
   const head=page('drill','补回重点表达',notebook?0:3);
   if(notebook)head.append(node('span',(notebook.index+1)+' / '+notebook.practice.length));
   const box=section(),line=node('p',null,'bt-english');
   line.lang='en';
   const gap=node('span','　','bt-blank');
   gap.setAttribute('role','img');
   gap.setAttribute('aria-label','blank');
   line.append(before,gap,after);
   const text=draft.reference?active.zh:draft.zh;
   box.append(node('strong','真题原句'),line);
   if(text&&!text.toLowerCase().includes(target.toLowerCase()))box.append(node('p',text,'bt-cue'));
   const form=node('form',null,'bt-gap-form'),field=node('input');
   field.id='bt-gap';
   field.lang='en';
   field.type='text';
   field.placeholder='写出刚才的表达';
   field.setAttribute('aria-label',field.placeholder);
   field.setAttribute('autocorrect','off');
   field.maxLength=160;
   field.autocomplete='off';
   field.autocapitalize='none';
   field.spellcheck=false;
   field.enterKeyHint='done';
   const check=action('核对原句','check',null);
   check.type='submit';
   function reveal(attempt){
    const same=T.sameExpression(target,attempt);
    gap.replaceWith(node('mark',target));
    const result=node('div',null,'bt-gap-result');
    result.id='bt-gap-result';
    result.tabIndex=-1;
    result.append(node('strong',same?'和原句一致':'原句用的是 '+target));
    if(attempt&&!same)result.append(node('p','你写的是 '+attempt));
    result.append(node('p',active.guide));
    const again=action('再遮一次','again',()=>{drill();$('bt-gap').focus();},'bt-secondary');
    form.replaceChildren(result,again);
    if(notebook&&notebook.index+1<notebook.practice.length){
     form.append(action('下一句','next-note',()=>{notebook.index++;drill();}));
    }
    result.focus();
   }
   form.onsubmit=event=>{
    event.preventDefault();
    if(field.value.trim())reveal(field.value.trim());
    else{info('写下表达，或直接看原句。',true);field.focus();}
   };
   form.append(field,newStatus(),check,action('看原句','show',()=>reveal(''),'bt-link'));
   const finish=action(notebook?'返回笔记':'返回对照','return',returnToCompare,'bt-link');
   body.append(box,form,finish);
  }
  function returnToCompare(){
   const focus=notebook?'bt-note-practice':'bt-drill';
   if(notebook){notebook=null;history();}
   else study();
   window.scrollTo(0,returnY);
   $(focus)?.focus({preventScroll:true});
  }
  function compare(){
   if(active.phrase){
    const pattern=section();
    pattern.classList.add('bt-expression');
    const collect=action(draft.note.includes(active.phrase)?'已加入笔记':'记到笔记','keep',saveExpression,'bt-link');
    pattern.append(node('strong','重点表达'),collect,node('p',active.phrase,'bt-english'),small(active.guide));
    if(T.cloze(active))pattern.append(action('遮住练这处','drill',practiceExpression,'bt-secondary'));
    body.append(pattern);
   }
   const desk=section(),content=node('div',null,'bt-versions');
   desk.classList.add('bt-desk');
   if(draft.last){
    const tabs=node('div',null,'bt-tabs');
    tabs.setAttribute('role','group');
    tabs.setAttribute('aria-label','选择对照版本');
    for(const prior of [false,true]){
     const option=action(prior?'和上次比':'和原文比',prior?'previous-version':'source-version',()=>{
      if(previous===prior)return;
      previous=prior;
      changeIndex=null;
      audio.stop();
      for(const el of tabs.children)el.setAttribute('aria-pressed',String(el===option));
      versions(content);
     },'bt-tab');
     option.setAttribute('aria-pressed',String(previous===prior));
     tabs.append(option);
    }
    desk.append(tabs);
   }
   desk.append(content);
   versions(content);
   body.append(desk);
   const translations=section();
   if(draft.reference)translations.append(disclosure('参考译文',active.zh));
   if(draft.zh.trim())translations.append(disclosure('我的中文',draft.zh));
   if(!draft.reference&&active.zh)translations.append(disclosure('参考译文',active.zh));
   if(draft.last&&!previous)translations.append(disclosure('上一次回译',draft.last,true));
   body.append(translations,input('note','表达笔记','记下一处想带到下一句的搭配或句型'));
  }
  function versions(host){
   const base=previous?draft.last:active.en;
   const {source,response,changes}=T.align(base,draft.en);
   const render=(caption,spans,kind)=>{
    const block=node('section',null,kind),text=node('p',null,'bt-english');
    text.lang='en';
    for(const span of spans){
     if(!span.different)text.append(span.text);
     else{
      const mark=node('mark',span.text);
      mark.dataset.change=span.change;
      text.append(mark);
     }
    }
    block.append(node('strong',caption),text);
    return block;
   };
   const baseName=previous?'上一次回译':'真题原文';
   const origin=render(baseName,source,'bt-original');
   const mine=render('我的回译',response,'bt-response');
   if(!previous)originalTools(origin);
   host.replaceChildren();
   if(changes.length){
    const bar=node('div',null,'bt-change-bar');
    const position=node('span');
    position.id='bt-change-position';
    const prev=action('‹','prev-change',()=>select(changeIndex-1),'bt-arrow');
    const next=action('›','next-change',()=>select(changeIndex+1),'bt-arrow');
    prev.setAttribute('aria-label','上一处差异');
    next.setAttribute('aria-label','下一处差异');
    bar.append(node('strong',changes.length>1?'逐处对照':'表达对照'));
    if(changes.length>1)bar.append(prev,position,next);
    else bar.append(node('small','1 处不同'));
    const pair=node('div',null,'bt-pair');
    pair.setAttribute('role','status');
    pair.setAttribute('aria-atomic','true');
    const coach=node('p',null,'bt-coach');
    if(changes.length>1){
     pair.tabIndex=0;
     pair.setAttribute('aria-label','逐处对照，左右滑动或按方向键切换');
     pair.onkeydown=event=>{
      if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
      event.preventDefault();
      select(changeIndex+(event.key==='ArrowLeft'?-1:1));
     };
     let start;
     pair.onpointerdown=event=>{
      if(!event.isPrimary||event.button!==0)return;
      start=event;
      pair.setPointerCapture(event.pointerId);
     };
     pair.onpointercancel=()=>{start=null;};
     pair.onpointerup=event=>{
      if(start?.pointerId!==event.pointerId)return;
      const x=event.clientX-start.clientX,y=event.clientY-start.clientY;
      start=null;
      if(Math.abs(x)>Math.max(45,Math.abs(y)*1.4))select(changeIndex+(x<0?1:-1));
     };
    }
    function select(index){
     if(index<0||index>=changes.length)return;
     changeIndex=index;
     const entry=changes[index];
     coach.textContent=T.checkpoint(entry.source,entry.response);
     position.textContent=(index+1)+' / '+changes.length;
     prev.disabled=index===0;
     next.disabled=index===changes.length-1;
     const excerpt=(name,value)=>{
      const row=node('div'),text=node('span');
      text.lang='en';
      const focus=node('b',value||'…');
      if(!value)focus.className='bt-omission';
      if(!value)focus.setAttribute('aria-label','此处无对应词');
      text.append(entry.before+' ',focus,' '+entry.after);
      row.append(node('small',name),text);
      return row;
     };
     pair.replaceChildren(excerpt('本次',entry.response),excerpt(previous?'上次':'原文',entry.source));
     for(const el of host.querySelectorAll('mark[data-change]'))el.toggleAttribute('data-current',Number(el.dataset.change)===index);
    }
    host.append(bar,pair,coach,mine,origin);
    for(const mark of host.querySelectorAll('mark[data-change]')){
     mark.onclick=()=>{
      if(!window.getSelection().isCollapsed)return;
      select(Number(mark.dataset.change));
      bar.scrollIntoView({block:'start'});
     };
    }
    select(changeIndex??T.priorityChange(changes));
   }else{
    host.append(node('p','用词和顺序一致。再检查大小写和标点。','bt-match'),mine,origin);
   }
  }
  function study(){
   const {stage}=draft;
   const step=stage==='read'?1:stage==='recall'?2:3;
   page('study',['译成中文','还原英文','对照表达'][step-1],step);
   const meta=small(title(active,step===2));
   meta.classList.add('bt-meta');
   if(step===2)meta.append(node('span','原文已隐藏'));
   body.append(meta);
   const actions=node('div',null,'bt-actions');
   if(step===1){
    body.append(sourcePanel(),input('zh','我的中文','谁做了什么？先写主干，再补充细节。'));
    actions.append(action('遮住原文，开始回译','translate',()=>move('translate')),
     action('存到明天回译','postpone',()=>move('postpone'),'bt-secondary'));
    if(active.zh)actions.append(action('改用参考译文','reference',()=>move('reference'),'bt-link'));
   }else if(step===2){
    const prompt=panel(draft.reference?'参考译文':'我的中文',draft.reference?active.zh:draft.zh);
    prompt.classList.add('bt-prompt');
    body.append(prompt,
     input('en','我的英文','用自己的英文还原句意，不必逐字对应。'));
    actions.append(action('对照原文','compare',()=>move('compare')),
     action('回到原文，修改中文','edit',()=>move('edit'),'bt-link'));
   }else{
    actions.classList.add('bt-review-actions');
    compare();
    actions.append(action('遮住再写','rewrite',()=>move('rewrite'),'bt-secondary'),
     action('明天重练','schedule',()=>move('schedule'),'bt-secondary'));
    if(stage==='done')actions.append(action(historyScroll!==null?'返回记录':'返回训练','exit',leave));
    else actions.append(action('完成本句','complete',()=>move('complete')));
   }
   body.append(newStatus(),actions);
  }
  function leave(){
   if(busy)return;
   if(dirty)persist(draft,returnFromStudy);
   else returnFromStudy();
  }
  function returnFromStudy(){
   if(screen==='study'&&historyScroll!==null){
    history();
    window.scrollTo(0,historyScroll);
   }else browse();
  }
  function goBack(){
   if(body.dataset.mode!=='translation')return false;
   if(busy)return true;
   if(screen==='drill'){returnToCompare();return true;}
   if(screen==='hub')return false;
   const cancel=body.querySelector('.bt-delete .bt-hint + button');
   if(cancel)cancel.click();
   else if(screen==='history'&&viaArchive)return false;
   else leave();
   return true;
  }
  function refresh(){
   if(shownDay===day()||$('pg-dialog').hidden||body.dataset.mode!=='translation')return;
   if(screen==='hub')browse();
   if(screen==='history')history();
  }
  return {goBack,summary,refresh,open:records=>{
   viaArchive=records&&Object.keys(rows()).length>0;
   if(viaArchive)showRecords();else browse();
  }};
 }
 root.WordWorldBackTranslationUI={mount};
})(window);

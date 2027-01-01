(function(){
 'use strict';
 const Library=window.WordWorldExamLibrary;
 const Bank=window.WordWorldExamWords;
 const Context=window.WordWorldWordContext;
 const Pronunciation=window.WordWorldPronunciation;
 function mount({body,header,open,menu,node,btn,read,save,word,examInfo,study,lookup}){
  let year=Library.years[0],largeText=false,back=null;
  let reading=null,frame=0;
  function measureReading(){
   frame=0;
   if(!reading||reading.text.hidden||!reading.text.isConnected)return;
   const end=reading.text.getBoundingClientRect().bottom+window.scrollY-window.innerHeight;
   const value=end>0?Math.round(100*Math.min(1,Math.max(0,window.scrollY/end))):100;
   reading.label.textContent=value+'%';
   document.getElementById('pg-progress').style.width=value+'%';
  }
  function queueMeasurement(){
   if(reading&&!frame)frame=requestAnimationFrame(measureReading);
  }
  window.addEventListener('scroll',queueMeasurement,{passive:true});
  window.addEventListener('resize',queueMeasurement);
  function page(label,progress,returnAction){
   reading=null;
   header(label,progress);
   back=returnAction;
   document.getElementById('pg-close').setAttribute('aria-label',back?'返回上一级':'退出真题');
   body.dataset.mode='paper';
   body.classList.toggle('paper-large',largeText);
  }
  function goBack(){
   if(confirming)return true;
   if(body.dataset.mode!=='paper'||!back)return false;
   const reference=body.querySelector('.paper-reference[open]');
   if(reference){reference.open=false;return true;}
   const confirmation=body.querySelector('.pg-redo p');
   if(confirmation){body.querySelector('.pg-redo .pg-secondary').click();return true;}
   const prompt=body.querySelector('.pg-check-prompt:not(:empty)');
   if(prompt){prompt.replaceChildren();body.querySelector('.pg-paper-actions .pg-button')?.focus();return true;}
   back();
   return true;
  }
  read().paperPractice=Library.normalise(read().paperPractice);

  function yearTitle(y){return y+' 年 '+(y>=2010?'英语一':'统考英语');}
  function title(text){
   const element=node('h2',text,'pg-heading');
   element.tabIndex=-1;
   body.append(element);
   window.scrollTo(0,0);
   return element;
  }
  function record(group){
   return read().paperPractice[group.key]||{answers:{},checked:false};
  }
  let confirming=false,sequence=0;
  const problem=node('p',null,'paper-save-error');
  problem.setAttribute('role','alert');
  async function saveRecord(group,value,afterSave){
   if(confirming)return;
   if(group.contentRevision)value.contentRevision=group.contentRevision;
   const previous=read().paperPractice[group.key];
   const generation=++sequence;
   if(afterSave){
    confirming=true;
    body.inert=true;
   }
   read().paperPractice[group.key]=value;
   const ok=await save();
   if(afterSave){
    confirming=false;
    body.inert=false;
   }
   if(generation!==sequence)return;
   problem.remove();
   if(ok){
    afterSave?.();
    return;
   }
   if(afterSave){
    if(previous)read().paperPractice[group.key]=previous;
    else delete read().paperPractice[group.key];
   }
   problem.textContent=afterSave?'未能保存，原答案已保留。请检查存储空间后重试。':'作答暂未保存，请检查设备空间或其他页面的更改。';
   if(body.dataset.mode==='paper')body.prepend(problem);
  }
  const topics=[
   ['阅读理解',['reading'],'M4 5h16v14H4zM8 9h8M8 13h5'],
   ['完形填空',['cloze'],'M3 6h8m4 0h6M3 12h3m12 0h3M3 18h12m3 0h3M9 10h6v4H9z'],
   ['阅读 B',['ordering','matching','gap_fill','heading_matching'],'M3 4h7v6H3zM14 14h7v6h-7zM15 6h4v4M9 18H5v-4'],
   ['翻译',['translation','translation_sentences'],'M3 6h12M9 3v3M5 10l6 6M13 6Q12 14 3 18M13 21l4-10 4 10M15 18h4'],
   ['写作',['writing'],'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4']
  ];
  let allGroups,scope='',scrollPoint=0;
  function overview(){
   allGroups??=Library.years.flatMap(Library.groups);
   return Bank.practiceOverview(allGroups,read().paperPractice);
  }
  function topicIcon(path){
   const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
   icon.setAttribute('viewBox','0 0 24 24');
   icon.setAttribute('aria-hidden','true');
   const line=document.createElementNS(icon.namespaceURI,'path');
   line.setAttribute('d',path);
   icon.append(line);
   return icon;
  }
  function refreshHub(enter){
   const {pending,wrong,checked}=overview();
   const get=id=>document.getElementById(id);
   get('practice-coverage').textContent=Library.years.length+' 套 · '+allGroups.reduce((sum,g)=>sum+g.questions.length,0).toLocaleString('zh-CN')+' 题';
   get('practice-records').textContent='已核对 '+checked+' / '+allGroups.length+' 个题组';
   get('practice-completion').style.width=checked*100/allGroups.length+'%';
   function shortcut(id,mode,caption,enabled){
    const button=get(id);
    button.querySelector('small').textContent=caption;
    button.disabled=!enabled;
    button.onclick=()=>enter(mode);
   }
   shortcut('practice-continue','pending',pending.length?pending.length+' 组未核对':'暂无进行中的题组',pending.length);
   shortcut('practice-wrong','wrong',wrong.length?wrong.length+' 道客观题':'暂无已核对错题',wrong.length);
   const types=get('practice-types');
   types.replaceChildren();
   for(const [label,kinds,path] of topics){
    const groups=allGroups.filter(g=>kinds.includes(g.type));
    const count=groups.filter(g=>read().paperPractice[g.key]?.checked).length;
    const button=btn('',()=>enter(label),'practice-type');
    const icon=topicIcon(path);
    button.append(icon,node('strong',label),node('small','已核对 '+count+' / '+groups.length+' 组'));
    types.append(button);
   }
  }
  function launch(mode=''){
   scope=mode;
   scrollPoint=0;
   if(scope==='wrong')mistakes();
   else if(scope)category();
   else show();
  }
  function catalog(){
   if(scope)category();
   else show();
   window.scrollTo(0,scrollPoint);
  }
  function category(){
   const {pending}=overview();
   const topic=topics.find(([label])=>label===scope);
   const groups=topic?allGroups.filter(g=>topic[1].includes(g.type)):pending;
   page('专项练习',0,null);
   const heading=title(topic?scope:'继续作答');
   if(!groups.length)body.append(node('p','所有已答题组都已核对。','pg-hint'));
   const rows=node('div',null,'pg-catalog-rows');
   for(const group of groups){
    const current=record(group),answered=Object.keys(current.answers).length;
    const row=btn('',()=>{
     scrollPoint=window.scrollY;
     year=Number(group.key.split(':')[0]);
     if(!topic){
      const first=group.questions.findIndex(q=>!current.answers[q.number]);
      question(group,first<0?group.questions.length-1:first);
     }else browse(group);
    },'pg-list-row');
    const date=group.key.split(':')[0]+' 年';
    row.append(node('strong',date+' · '+group.title),node('small',current.checked?'已核对':answered?'已答 '+answered+'/'+group.questions.length:group.questions.length+' 题'));
    rows.append(row);
   }
   body.append(rows);
   open();
   heading.focus({preventScroll:true});
  }
  function mistakes(){
   const {wrong}=overview();
   page('错题再练',0,null);
   const heading=title('原卷错题 · '+wrong.length+' 题');
   body.append(node('p','按原卷分组，每次最多练 5 题。再练保留原卷成绩和复习计划。','pg-hint'));
   const rows=node('div',null,'pg-catalog-rows');
   const byGroup=new Map();
   for(const item of wrong){
    const {group}=item;
    if(!byGroup.has(group))byGroup.set(group,[]);
    byGroup.get(group).push(item);
   }
   for(const [group,questions] of byGroup){
    for(let i=0;i<questions.length;i+=5){
     const batch=questions.slice(i,i+5);
     const row=btn('',()=>{
      scrollPoint=window.scrollY;
      retry(batch,0,[]);
     },'pg-list-row');
     const label=node('strong',group.key.split(':')[0]+' 年 · '+group.title);
     label.append(node('span','第 '+batch.map(x=>x.question.number).join('、')+' 题','retry-numbers'));
     row.append(label,node('small','再练'));
     rows.append(row);
    }
   }
   body.append(rows);
   open();
   heading.focus({preventScroll:true});
   window.scrollTo(0,scrollPoint);
  }
  function retry(items,i,missed){
   if(i===items.length){
    page('错题再练',100,mistakes);
    const heading=title('这次答对 '+(items.length-missed.length)+' / '+items.length+' 题');
    if(missed.length){
     body.append(node('p','还需巩固 · 第 '+missed.map(x=>x.question.number).join('、')+' 题','pg-result'));
     body.append(btn('只练本轮错题',()=>retry(missed,0,[])));
    }
    body.append(node('p','原卷记录已保留。','pg-hint'),btn('返回错题',mistakes,missed.length?'pg-secondary':'pg-button'));
    heading.focus({preventScroll:true});
    return;
   }
   const {group,question:q,answer}=items[i];
   const opts=Bank.choices(group,q);
   page('错题再练 · '+(i+1)+' / '+items.length,100*i/items.length,mistakes);
   const heading=title(group.key.split(':')[0]+' · '+group.title+' · 第 '+q.number+' 题');
   questionText(group,q);
   const action=btn('确认答案',()=>{
    if(!selected||submitted)return;
    submitted=true;
    const right=selected===q.answer;
    for(const control of buttons.children){
     control.disabled=true;
     const correct=control.dataset.choice===q.answer;
     const picked=control.dataset.choice===selected;
     if(!correct&&!picked)continue;
     control.dataset.outcome=correct?'right':'wrong';
     const label=node('strong',correct?(picked?'本次选对':'正确选项'):'本次选错');
     label.lang='zh-CN';
     control.append(label);
    }
    action.remove();
    const status=node('p',(right?'这次答对了':'这次仍需巩固')+' · 原卷选择 '+answer,'pg-result');
    status.tabIndex=-1;
    body.append(status);
    feedback(q,opts,selected,true);
    body.append(btn(i+1<items.length?'下一题':'查看结果',()=>retry(items,i+1,right?missed:[...missed,items[i]])));
    status.focus();
    status.scrollIntoView({block:'center'});
   });
   let selected,submitted=false;
   const buttons=optionsList(group,opts,null,key=>{selected=key;action.disabled=false;});
   action.disabled=true;
   body.append(buttons,action);
   heading.focus({preventScroll:true});
  }
  function show(y=year,focusYear=false){
   year=y;
   page('历年真题',0,null);
   const heading=title('选择题组');
   const filter=node('label','试卷年份','pg-field paper-year');
   const select=node('select',null,'pg-catalog-filter');
   select.setAttribute('aria-label','试卷年份');
   for(const y of Library.years){
    const option=node('option',yearTitle(y));
    option.value=String(y);
    select.append(option);
   }
   select.value=String(year);
   select.onchange=()=>show(Number(select.value),true);
   filter.append(select);
   body.append(filter);
   const rows=node('div',null,'pg-catalog-rows');
   for(const group of Library.groups(year)){
    const state=record(group),answered=Object.keys(state.answers).length;
    const score=Bank.score(group,state.answers);
    const row=btn('',()=>{scrollPoint=window.scrollY;browse(group);},'pg-list-row');
    const status=state.checked?(score.total?'答对 '+score.correct+'/'+score.total+' 题':'已核对'):answered?'已答 '+answered+' 题':'';
    const topic=topics.find(([,types])=>types.includes(group.type));
    if(topic){
     const icon=node('span',null,'paper-icon');
     icon.append(topicIcon(topic[2]));
     row.append(icon);
    }
    row.append(node('strong',group.title),node('small',status||group.questions.length+' 题'));
    if(state.checked||answered)row.dataset.status=state.checked?'checked':'started';
    rows.append(row);
   }
   body.append(rows,btn('返回真题与语篇',menu,'pg-quiet'));
   open();
   (focusYear?select:heading).focus({preventScroll:true});
  }

  function plain(text){
   return String(text||'').replace(/<\/?u>/gi,'').replace(/<[^>]*>/g,' ')
    .replace(/\{\{\s*(\d+)\s*\}\}/g,' [$1] ');
  }
  function paragraphs(group){
   return (Array.isArray(group.passage)?group.passage:[group.passage]).filter(Boolean).map(plain);
  }
  function passage(group,expanded){
   const panel=expanded?node('section',null,'paper-reader'):node('details',null,'pg-notes paper-reference');
   if(!expanded){
    const summary=node('summary','原文与作答要求');
    panel.append(summary);
    panel.ontoggle=()=>{
     summary.textContent=panel.open?'收起原文':'原文与作答要求';
     if(!panel.open){
      window.scrollTo(0,0);
      summary.focus({preventScroll:true});
     }
    };
   }
   if(group.instructions){
    const instructions=node('p',plain(group.instructions),'pg-hint');
    instructions.lang='en';
    if(expanded&&group.type==='reading'&&group.passage){
     const notes=node('details',null,'paper-directions');
     notes.append(node('summary','作答要求'),instructions);
     notes.ontoggle=queueMeasurement;
     panel.append(notes);
    }else panel.append(instructions);
   }
   const content=node('div',null,'pg-passage pg-paper-text');
   content.lang='en';
   for(const paragraph of paragraphs(group))content.append(node('p',paragraph));
   if(content.childElementCount)panel.append(content);
   if(group.order?.length){
    panel.append(node('p',group.order.map(slot=>slot.given||'['+slot.number+']').join(' → '),'pg-example'));
   }
   if(group.options){
    const options=node('div',null,'pg-paper-shared-options');
    options.lang='en';
    for(const [letter,text] of Object.entries(group.options))options.append(node('p',letter+'. '+plain(text)));
    panel.append(options);
   }
   return panel;
  }

  function marked(cue,cls='pg-example'){
   const line=node('p',null,cls);
   line.lang='en';
   line.append(cue.before,node('mark',cue.target),cue.after);
   return line;
  }

  function glossary(group){
   const focus=Bank.groupVocabulary(group,id=>{
    const item=word(id);
    return item?{...examInfo(item),cefr:item.priority?.cefr}:null;
   });
   if(!focus.length)return;
   const panel=node('section',null,'pg-vocabulary');
   const list=node('div',null,'pg-vocabulary-list'),gloss=node('div',null,'pg-paper-gloss');
   gloss.hidden=true;
   panel.append(list,gloss);
   const terms=node('div',null,'pg-paper-terms'),expressions=node('div',null,'pg-paper-terms');
   const status=node('p','','pg-hint');
   status.setAttribute('role','status');
   status.hidden=true;
   const labels=new Set(focus.map(entry=>entry.id.toLowerCase()));
   const items=[];
   for(const entry of focus){
    const {id,phrase}=entry;
    if(!word(id))continue;
    const cue=Library.passageExcerpt(id,group.key);
    const collocation=WordWorldReading.phrase(id,cue);
    const usePair=collocation&&!labels.has(collocation.phrase)&&!labels.has(collocation.text.toLowerCase());
    const label=usePair?collocation.text:id;
    if(usePair){labels.add(collocation.phrase);labels.add(label.toLowerCase());}
    items.push({...entry,cue,label,isExpression:!!(phrase||usePair)});
   }
   items.sort((a,b)=>Number(b.isExpression)-Number(a.isExpression));
   let listPosition=0,selected=0;
   function reset(focusList){
    Pronunciation.stop();
    gloss.hidden=true;
    list.hidden=false;
    if(focusList){
     window.scrollTo(0,listPosition);
     items[selected].term.focus({preventScroll:true});
    }
   }
   function preview(index){
    Pronunciation.stop();
    selected=index;
    const {id,cue,info,match,label}=items[index];
    const entry=word(id);
    list.hidden=true;
    gloss.hidden=false;
    const head=node('div',null,'gloss-head');
    head.append(btn('返回词表',()=>reset(true),'gloss-list'),node('small',(index+1)+' / '+items.length));
    const name=node('h3',id);
    name.lang='en';
    name.tabIndex=-1;
    gloss.replaceChildren(head,name);
    if(entry.phonetic)gloss.append(node('span',entry.phonetic,'gloss-phonetic'));
    const pair=WordWorldReading.phraseNote(id,cue);
    if(pair)gloss.append(pair);
    gloss.append(node('p',entry.meaning,'gloss-meaning'));
    if(cue){
     const line=marked(cue,'pg-paper-text gloss-sentence');
     gloss.append(line);
    }
    const spoken=Pronunciation.recording(label)?label:id;
    gloss.append(Pronunciation.controls({word:spoken,example:cue&&cue.before+cue.target+cue.after}));
    const locations=[['正文',match.body],['题干',match.stem],['正确选项',record(group).checked?match.answer:0]]
     .filter(([,n])=>n>0).map(([text,n])=>text+' '+n+' 次');
    if(info.exam?.total)locations.push('英一 '+info.exam.total+' 次 · '+info.exam.years+'/16 年');
    if(locations.length)gloss.append(node('p',locations.join(' · '),'gloss-counts'));
    const actions=node('div',null,'gloss-actions');
    actions.append(btn('查词与收藏',()=>lookup({term:id,excerpt:cue?cue.before+cue.target+cue.after:''}),'pg-quiet'));
    actions.append(btn(read().activeSession?'回看这个词':'学习这个词',()=>study([id],group.key),'pg-secondary'));
    gloss.append(actions);
    const nav=node('div',null,'gloss-nav');
    const previous=btn('上一个',()=>preview(index-1),'pg-secondary');
    previous.disabled=index===0;
    nav.append(previous,btn(index===items.length-1?'回到词表':'下一个',()=>index===items.length-1?reset(true):preview(index+1)));
    gloss.append(nav);
    panel.scrollIntoView({block:'start'});
    name.focus({preventScroll:true});
   }
   for(const [i,item] of items.entries()){
    item.term=btn(item.label,()=>{listPosition=window.scrollY;preview(i);},'pg-paper-term');
    item.term.lang='en';
    (item.isExpression?expressions:terms).append(item.term);
   }

   const train=btn(read().activeSession?'回看一组重点词':'学一组重点词',()=>{
    const state=read(),now=Date.now();
    const ids=focus.map(item=>item.id).filter(id=>{
     const progress=state.progress[id];
     return progress?Date.parse(progress.due)<=now||['again','hard'].includes(progress.lastRating):state.known?.[id]!==true;
    });
    status.hidden=!!ids.length;
    if(ids.length)study(ids,group.key);
    else status.textContent='可以点选重点词单独复习。';
   },'pg-secondary');
   if(expressions.childElementCount)list.append(node('h3','重点搭配 · '+expressions.childElementCount),expressions);
   if(terms.childElementCount)list.append(node('h3','重点词 · '+terms.childElementCount),terms);
   list.append(train,status);
   return {panel,reset,reviewing:()=>!gloss.hidden};
  }

  function browse(group,position=0){
   page(yearTitle(year),0,catalog);
   const heading=title(group.title);
   const state=record(group);
   const text=passage(group,true),vocabulary=glossary(group),terms=vocabulary?.panel;
   const label=node('span','','paper-index');
   label.setAttribute('aria-label','阅读位置');
   document.getElementById('pg-step').append(label);
   reading={text,label};
   const actions=node('div',null,'paper-toolbar');
   const size=btn('大字',()=>{
    const top=actions.getBoundingClientRect().bottom;
    const anchor=!text.hidden&&Array.from(text.querySelectorAll('p')).find(p=>p.getBoundingClientRect().bottom>top);
    const rect=anchor?.getBoundingClientRect();
    largeText=!largeText;
    body.classList.toggle('paper-large',largeText);
    size.setAttribute('aria-pressed',String(largeText));
    if(rect?.height&&rect.top<top){
     const next=anchor.getBoundingClientRect();
     window.scrollBy(0,next.top-top+(top-rect.top)*next.height/rect.height);
    }
    queueMeasurement();
   },'paper-size');
   size.setAttribute('aria-pressed',String(largeText));
   size.setAttribute('aria-label','大字阅读');
   actions.append(size);
   let readingPosition=position;
   if(terms){
    const toggle=btn('重点词',()=>{
     const toTerms=!text.hidden;
     if(toTerms)readingPosition=window.scrollY;
     vocabulary.reset(false);
     back=toTerms?()=>vocabulary.reviewing()?vocabulary.reset(true):toggle.click():catalog;
     text.hidden=toTerms;
     label.hidden=toTerms;
     toggle.setAttribute('aria-pressed',String(toTerms));
     terms.hidden=!toTerms;
     toggle.textContent=toTerms?'回原文':'重点词';
     window.scrollTo(0,toTerms?0:readingPosition);
     queueMeasurement();
    },'paper-terms-toggle');
    toggle.setAttribute('aria-pressed','false');
    terms.hidden=true;
    actions.append(toggle);
   }
   body.append(actions,text);
   if(terms)body.append(terms);
   if(state.historical)body.append(node('p','旧作答已保留。该记录的选项版本无法核对，可重新作答。','pg-hint'));
   const first=group.questions.findIndex(q=>!state.answers[q.number]);
   actions.append(btn(state.checked?'查看答案':Object.keys(state.answers).length?'继续答题':'开始答题',()=>{
    const scroll=text.hidden?readingPosition:window.scrollY;
    if(state.checked)results(group,scroll);
    else question(group,Math.max(0,first),scroll);
   }));
   body.append(btn(scope?'返回练习列表':'返回本年试卷',catalog,'pg-quiet'));
   if(position)window.scrollTo(0,position);
   queueMeasurement();
   heading.focus({preventScroll:true});
  }

  function questionText(group,q){
   const text=paragraphs(group).join('\n\n');
   if(q.stem){
    const prompt=node('p',plain(q.stem),'pg-question pg-paper-prompt');
    prompt.lang='en';
    body.append(prompt);
   }else if(group.type==='cloze'){
    const cue=Context.passageSentence(text,'['+q.number+']');
    if(cue&&(cue.before.length+cue.after.length)<400)body.append(marked(cue));
   }
   if(group.visual)body.append(node('p','这道写作题的题干提到图示。可阅读题干和参考范文。','pg-hint'));
   body.append(passage(group,false));
  }
  function optionsList(group,opts,answer,select){
    const choices=node('div',null,'pg-paper-choices');
    for(const [key,value] of Object.entries(opts)){
     const excerpt=plain(value);
     const preview=group.options&&excerpt.length>100?excerpt.slice(0,100)+'…':excerpt;
     const option=btn('',()=>{
      select(key);
      for(const entry of choices.children)entry.setAttribute('aria-pressed',String(entry===option));
     },'pg-option');
     option.append(node('span',key,'paper-letter'),node('span',preview));
    option.lang='en';
     option.dataset.choice=key;
     option.setAttribute('aria-pressed',String(key===answer));
     choices.append(option);
    }
    return choices;
  }

  function question(group,index,position=0){
   const q=group.questions[index],state=record(group),opts=Bank.choices(group,q),answer=state.answers[q.number];

   const returnToGroup=()=>state.checked?results(group,position):browse(group,position);
   page(group.title,100*(index+1)/group.questions.length,returnToGroup);
   document.getElementById('pg-step').append(node('span',(index+1)+' / '+group.questions.length,'paper-index'));
   const heading=title('第 '+q.number+' 题');
   questionText(group,q);
   if(state.checked){
    feedback(q,opts,answer);
   }else if(opts){
    body.append(optionsList(group,opts,answer,key=>{
     state.answers[q.number]=key;
     saveRecord(group,state);
    }));
   }else{
    const label=node('label','你的答案','pg-field'),input=node('textarea');
    input.value=answer||'';
    input.maxLength=2000;
    input.oninput=()=>{
     if(input.value.trim())state.answers[q.number]=input.value;
     else delete state.answers[q.number];
     saveRecord(group,state);
    };
    label.append(input);
    body.append(label);
   }

   const last=index===group.questions.length-1;
   const actions=node('div',null,'pg-paper-actions');
   body.append(actions);
   if(index>0)actions.append(btn('上一题',()=>question(group,index-1,position),'pg-secondary'));
   if(!last)actions.append(btn('下一题',()=>question(group,index+1,position)));
   else if(state.checked)actions.append(btn('返回本组结果',returnToGroup));
   else{
    function check(){
     const checked={...state,checked:true,checkedAt:new Date().toISOString()};
     saveRecord(group,checked,()=>results(group,position));
    }
    const prompt=node('div',null,'pg-check-prompt');
    const submit=btn('核对本组答案',()=>{
     const missing=group.questions.filter(item=>!state.answers[item.number]);
     if(!missing.length){check();return;}
     const first=group.questions.indexOf(missing[0]);
     const returnButton=btn('去补答',()=>question(group,first,position));
     prompt.replaceChildren(node('p','还有 '+missing.length+' 题未答，核对后将锁定本组答案。','pg-hint'));
     const buttons=node('div',null,'pg-paper-actions');
     buttons.append(btn('仍然核对',check,'pg-secondary'),returnButton);
     prompt.append(buttons);
     returnButton.focus();
    });
    actions.append(submit);
    body.append(prompt);
   }
   if(!last||!state.checked)body.append(btn(state.checked?'返回本组结果':'返回本组原文',returnToGroup,'pg-quiet'));
   heading.focus({preventScroll:true});
  }

  function feedback(q,opts,answer,annotated=false){
   const result=node('section',null,'pg-paper-feedback');
   if(!annotated&&answer)result.append(node('p','你的答案 · '+answer+(opts?' '+plain(opts[answer]):''),opts&&answer!==q.answer?'pg-error':''));
   else if(!answer)result.append(node('p','未作答','pg-hint'));
   const right=opts?q.answer+' · '+plain(opts[q.answer]):plain(q.answer);
   if(!annotated||answer!==q.answer)result.append(node('p','参考答案 · '+right,'pg-good'));
   if(q.explanation){
    const explanation=node('details',null,'pg-notes');
    explanation.append(node('summary','查看来源解析'),node('p',plain(q.explanation),'pg-paper-explanation'),
     node('small','来源为 Structured-Kaoyan-English 整理的公开教辅资料，著作权归原作者或出版方。','pg-hint'));
    result.append(explanation);
   }
   if(result.childElementCount)body.append(result);
  }

  function results(group,position=0){
   page(group.title,100,()=>browse(group,position));
   const heading=title('本组答案');
   const state=record(group),score=Bank.score(group,state.answers);
   if(state.rescored)body.append(node('p','本组历史成绩已按新版答案校订，原选项保留。','pg-hint'));
   body.append(node('p',score.total?'答对 '+score.correct+'/'+score.total+' 题 · 已答 '+score.answered+' 题':'可逐题对照参考答案。','pg-result'));
   for(const [i,q] of group.questions.entries()){
    const answer=state.answers[q.number],opts=Bank.choices(group,q);
    const status=opts?(answer===q.answer?'正确':answer?'待巩固':'未作答'):(answer?'已填写':'查看参考');
    const row=btn('',()=>question(group,i,position),'pg-list-row paper-result-row');
    row.append(node('strong','第 '+q.number+' 题'),node('span',status));
    if(opts&&answer)row.dataset.outcome=answer===q.answer?'right':'wrong';
    body.append(row);
   }
   const actions=node('div',null,'pg-redo');
   const redo=btn('重做本组',()=>{
    const cancel=btn('保留答案',()=>{
     actions.replaceChildren(redo);
     redo.focus();
    },'pg-secondary');
    const confirm=btn('清空并重做',()=>{
     const cleared={answers:{},checked:false,...(state.historical?{historical:state.historical}:{})};
     saveRecord(group,cleared,()=>question(group,0,position));
    });
    const buttons=node('div',null,'pg-paper-actions');
    buttons.append(cancel,confirm);
    actions.replaceChildren(node('p','将清空本组答案、成绩和对应错题。','pg-hint'),buttons);
    cancel.focus();
   },'pg-secondary');
   actions.append(redo);
   body.append(actions,btn(scope?'返回练习列表':'返回本年试卷',catalog,'pg-quiet'));
   heading.focus({preventScroll:true});
  }
  return {show:launch,refreshHub,goBack};
 }
 window.WordWorldExamPapersUI={mount};
})();

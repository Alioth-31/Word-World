(function(){
 'use strict';
 const Library=window.WordWorldExamLibrary;
 const Bank=window.WordWorldExamWords;
 const Context=window.WordWorldWordContext;
 const Pronunciation=window.WordWorldPronunciation;
 function mount({body,header,open,menu,node,btn,read,save,word,examInfo,study,lookup}){
  let year=Library.years[0];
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
  function saveRecord(group,value){
   if(group.contentRevision)value.contentRevision=group.contentRevision;
   read().paperPractice[group.key]=value;
   save();
  }
  function show(y=year,focusYear=false){
   year=y;
   header('历年真题');
   const heading=title(yearTitle(year));
   const filter=node('label','试卷年份','pg-field');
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
    const row=btn('',()=>browse(group),'pg-list-row');
    const status=state.checked?(score.total?'答对 '+score.correct+'/'+score.total+' 题':'已核对'):answered?'已答 '+answered+' 题':'';
    row.append(node('strong',group.title),node('small',group.questions.length+' 题'+(status?' · '+status:'')));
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
   const panel=node('details',null,'pg-notes');
   panel.open=expanded;
   panel.append(node('summary','原文与作答要求'));
   if(group.instructions){
    const instructions=node('p',plain(group.instructions),'pg-hint');
    instructions.lang='en';
    panel.append(instructions);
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
   const wordCount=paragraphs(group).join(' ').match(/[A-Za-z]+(?:['’\-][A-Za-z]+)*/g)?.length||0;
   const focus=Bank.rankVocabulary(group.vocabulary,id=>{
    const item=word(id);
    return item?{...examInfo(item),cefr:item.priority?.cefr}:null;
   },wordCount);
   if(!focus.length)return;
   const panel=node('details',null,'pg-notes');
   panel.append(node('summary','本组重点词 · '+focus.length+' 个'));
   const terms=node('div',null,'pg-paper-terms'),expressions=node('div',null,'pg-paper-terms');
   const gloss=node('div',null,'pg-paper-gloss');
   gloss.setAttribute('aria-live','polite');
   const status=node('p','','pg-hint');
   status.setAttribute('role','status');
   status.hidden=true;

   for(const {id,match,info,phrase} of focus){
    const item=word(id);
    if(!item)continue;
    const term=btn(id,()=>{
     for(const choice of [...expressions.children,...terms.children])choice.setAttribute('aria-pressed',String(choice===term));
     Pronunciation.stop();
     const cue=Library.context(id,0,group.key);
     gloss.replaceChildren(node('strong',id),node('p',item.meaning));
     const locations=[['正文',match.body],['题干',match.stem],['正确选项',match.answer]]
      .filter(([,n])=>n>0).map(([label,n])=>label+' '+n+' 次');
     if(info.exam?.total)locations.push('英语一 '+info.exam.total+' 次 · '+info.exam.years+'/16 年');
     gloss.append(node('p',locations.join(' · '),'pg-hint'));
     if(cue)gloss.append(marked(cue),Pronunciation.controls({example:cue.before+cue.target+cue.after}));
     gloss.append(btn('查详细释义',()=>lookup({term:id,excerpt:cue?cue.before+cue.target+cue.after:''}),'pg-quiet'));
     gloss.append(btn('学习这个词',()=>study([id],group.key),'pg-secondary'));
     gloss.scrollIntoView({block:'nearest'});
    },'pg-paper-term');
    term.lang='en';
    term.setAttribute('aria-pressed','false');
    (phrase?expressions:terms).append(term);
   }

   const train=btn('学一组重点词',()=>{
    const state=read(),now=Date.now();
    const ids=focus.map(item=>item.id).filter(id=>{
     const progress=state.progress[id];
     return progress?Date.parse(progress.due)<=now||['again','hard'].includes(progress.lastRating):state.known?.[id]!==true;
    });
    status.hidden=!!ids.length;
    if(ids.length)study(ids,group.key);
    else status.textContent='可以点选重点词单独复习。';
   },'pg-secondary');
   if(expressions.childElementCount)panel.append(node('p','重点搭配','pg-context-label'),expressions);
   if(expressions.childElementCount&&terms.childElementCount)panel.append(node('p','重点词','pg-context-label'));
   panel.append(terms,gloss,train,status);
   body.append(panel);
  }

  function browse(group){
   header(yearTitle(year));
   const heading=title(group.title);
   const state=record(group);
   body.append(passage(group,true));
   glossary(group);
   if(state.historical)body.append(node('p','旧作答已保留。该记录的选项版本无法核对，可重新作答。','pg-hint'));
   const first=group.questions.findIndex(q=>!state.answers[q.number]);
   body.append(
    btn(state.checked?'查看本组答案':Object.keys(state.answers).length?'继续答题':'开始答题',
     ()=>state.checked?results(group):question(group,Math.max(0,first))),
    btn('返回本年试卷',()=>show(),'pg-quiet')
   );
   heading.focus({preventScroll:true});
  }

  function question(group,index){
   const q=group.questions[index],state=record(group),opts=Bank.choices(group,q),answer=state.answers[q.number];
   const text=paragraphs(group).join('\n\n');
   header(group.title,100*(index+1)/group.questions.length);
   const heading=title('第 '+q.number+' 题');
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
   if(state.checked){
    feedback(q,opts,answer);
   }else if(opts){
    const choices=node('div',null,'pg-paper-choices');
    for(const [key,value] of Object.entries(opts)){
     const excerpt=plain(value);
     const preview=group.options&&excerpt.length>100?excerpt.slice(0,100)+'…':excerpt;
     const option=btn(key+'. '+preview,()=>{
      state.answers[q.number]=key;
      saveRecord(group,state);
      for(const entry of choices.children)entry.setAttribute('aria-pressed',String(entry===option));
     },'pg-option');
     option.lang='en';
     option.setAttribute('aria-pressed',String(key===answer));
     choices.append(option);
    }
    body.append(choices);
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
   if(index>0)actions.append(btn('上一题',()=>question(group,index-1),'pg-secondary'));
   if(!last)actions.append(btn('下一题',()=>question(group,index+1)));
   else actions.append(btn(state.checked?'返回本组结果':'核对本组答案',()=>{
    if(!state.checked)state.checkedAt=new Date().toISOString();
    state.checked=true;
    saveRecord(group,state);
    results(group);
   }));
   body.append(actions,btn(state.checked?'返回本组结果':'返回本组原文',()=>state.checked?results(group):browse(group),'pg-quiet'));
   heading.focus({preventScroll:true});
  }

  function feedback(q,opts,answer){
   const result=node('section',null,'pg-paper-feedback');
   if(answer)result.append(node('p','你的答案 · '+answer+(opts?' '+plain(opts[answer]):'')));
   else result.append(node('p','未作答','pg-hint'));
   const right=opts?q.answer+' · '+plain(opts[q.answer]):plain(q.answer);
   result.append(node('p','参考答案 · '+right,opts&&answer!==q.answer?'pg-error':'pg-good'));
   if(q.explanation){
    const explanation=node('details',null,'pg-notes');
    explanation.append(node('summary','查看来源解析'),node('p',plain(q.explanation),'pg-paper-explanation'),
     node('small','来源为 Structured-Kaoyan-English 整理的公开教辅资料，著作权归原作者或出版方。','pg-hint'));
    result.append(explanation);
   }
   body.append(result);
  }

  function results(group){
   header(group.title,100);
   const heading=title('本组答案');
   const state=record(group),score=Bank.score(group,state.answers);
   if(state.rescored)body.append(node('p','本组历史成绩已按新版答案校订，原选项保留。','pg-hint'));
   body.append(node('p',score.total?'答对 '+score.correct+'/'+score.total+' 题 · 已答 '+score.answered+' 题':'可逐题对照参考答案。','pg-result'));
   for(const [i,q] of group.questions.entries()){
    const answer=state.answers[q.number],opts=Bank.choices(group,q);
    const status=opts?(answer===q.answer?'正确':answer?'待巩固':'未作答'):(answer?'已填写':'查看参考');
    body.append(btn('第 '+q.number+' 题 · '+status,()=>question(group,i),'pg-list-row'));
   }
   body.append(btn('重做本组',()=>{
    saveRecord(group,{answers:{},checked:false,...(state.historical?{historical:state.historical}:{})});
    question(group,0);
   },'pg-secondary'),btn('返回本年试卷',()=>show(),'pg-quiet'));
   heading.focus({preventScroll:true});
  }
  return {show};
 }
 window.WordWorldExamPapersUI={mount};
})();

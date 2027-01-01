/* Read exam excerpts without creating a lesson, assigning reviews or recording scores. */
(function(){
 'use strict';
 const library=window.WordWorldExamLibrary;
 const phrase=WordWorldStudyVocabulary.phraseGuide(window.WWPreviewWords,window.WordWorldReadingPhrases);
 const usage=WordWorldStudyVocabulary.usageGuide(window.WordWorldExamUsage);
 function phraseNote(id,cue,entry){
  const match=entry?{text:entry.chunk,meaning:entry.meaning}:phrase(id,cue);
  if(!match)return null;
  const note=document.createElement('div');
  note.className='reading-phrase';
  const label=document.createElement('small'),text=document.createElement('strong'),meaning=document.createElement('span');
  label.textContent=entry?'原句用法':'原句搭配';
  text.textContent=match.text;
  text.lang='en';
  meaning.textContent=match.meaning;
  note.append(label,text);
  if(!entry||entry.sense!==match.meaning)note.append(meaning);
  if(entry?.tip){
   const tip=document.createElement('span');
   tip.className='reading-tip';
   tip.textContent=entry.tip;
   note.append(tip);
  }
  return note;
 }
 function excerpt(target,cue,around){
  const mark=document.createElement('mark');
  mark.textContent=cue.target;
  target.lang='en';
  target.replaceChildren(cue.before,mark,cue.after);
  for(const side of ['previous','next']){
   if(!around?.[side])continue;
   const extra=document.createElement('span');
   extra.className='reading-neighbor';
   extra.textContent=around[side];
   if(side==='previous')target.prepend(extra,' ');
   else target.append(' ',extra);
  }
 }

 function selectedText(group,word,examInfo,state,cycle){
  const matches=WordWorldExamWords.groupVocabulary(group,id=>{
   const entry=word(id);
   return entry&&{...examInfo(entry),cefr:entry.priority?.cefr};
  });
  const candidates=[];
  for(const {id,match,priority} of matches){
   if(!word(id)||!match.ref||library.references(id,group.key)[0]!==match.ref)continue;
   const cue=library.context(id,0,group.key);
   const [,,from,to]=match.ref;
   const saved=state.savedWords.includes(id);
   const weak=['again','hard'].includes(state.progress[id]?.lastRating);
   const score=priority+(weak ? .14 : 0)+(saved ? .08 : 0)+(phrase(id,cue) ? .1 : 0);
   candidates.push({id,score,part:match.ref[1],from,to});
  }
  // One anchor per sentence. Alternate strong candidates in following cycles and
  // order the resulting excerpts as they appeared in the passage.
  candidates.sort((a,b)=>b.score-a.score);
  const pool=[],seen=new Set();
  for(const choice of candidates){
   const key=choice.part+':'+choice.from+':'+choice.to;
   if(seen.has(key))continue;
   seen.add(key);
   pool.push(choice);
  }
  if(!pool.length)return [];
  const fixed=pool.slice(0,2),alternates=pool.slice(2);
  const offset=alternates.length?cycle*4%alternates.length:0;
  const picked=fixed.concat(alternates.slice(offset),alternates.slice(0,offset)).slice(0,6);
  return picked.sort((a,b)=>a.part-b.part||a.from-b.from).map(item=>item.id);
 }

 function collections({read,day,word,examInfo,wordsOn,focus}){
  const state=read(),today=day();
  const available=id=>word(id)&&library.references(id).length;
  if(focus?.length)return [{title:'薄弱词重读',ids:focus.filter(available)}].filter(item=>item.ids.length);
  const items=new Set(wordsOn(today));
  for(const event of state.evidence){
   if(event.day===today&&event.kind==='word')items.add(event.id);
  }
  const weak=id=>['hard','again'].includes(state.progress[id]?.lastRating);
  const daily=[...items].filter(available).sort((a,b)=>Number(weak(b))-Number(weak(a)));
  const saved=state.savedWords.filter(available).reverse();
  const options=[];
  if(daily.length)options.push({id:'today',title:'今日所学',ids:daily});
  if(saved.length)options.push({id:'saved',title:'我的收藏',ids:saved});

  // Rotate through English I reading passages, keeping each excerpt in its own text.
  const serial=Math.floor(Date.parse(today)/86400000);
  const years=library.years.filter(y=>y>=2010);
  const texts=library.groups(years[serial%years.length]).filter(g=>g.type==='reading');
  const text=texts[Math.floor(serial/years.length)%texts.length];
  if(text){
   const ids=selectedText(text,word,examInfo,state,Math.floor(serial/(years.length*texts.length)));
   if(ids.length)options.push({title:'每日精选',ids,group:text.key});
  }
  return options;
 }

 function open(api){
  const {body,header,node,btn,word,lookup,close}=api;
  const options=collections(api);
  header(api.focus?'薄弱词重读':'真题伴读');
  body.dataset.mode='reading';
  body.classList.remove('paper-large');
  document.getElementById('pg-close').setAttribute('aria-label','退出伴读');
  api.open();
  if(!options.length){
   body.append(node('p','暂时没有可读的原句。'));
   return;
  }
  let section=options[0],index=0,alternative=0,order=[],expanded=true;
  const tabs=node('div',null,'reading-tabs'),panel=node('article',null,'reading-panel');
  tabs.setAttribute('role','group');
  tabs.setAttribute('aria-label','伴读来源');
  const position=node('span',null,'reading-count');
  const title=node('h2',null,'reading-term');
  title.lang='en';
  title.tabIndex=-1;
  const text=node('p',null,'pg-paper-text reading-text');
  const more=btn('收起上下文',()=>{expanded=!expanded;paint();},'reading-more');
  const swap=btn('换一句',()=>{alternative=(alternative+1)%references().length;paint();},'reading-swap');
  const controls=node('div',null,'reading-controls');
  controls.append(more,swap);
  const voice=node('div',null,'reading-voice');
  const meaning=node('div',null,'reading-definition');
  const definition=node('p');
  const lookupButton=btn('查词与收藏',()=>lookup({term:id(),excerpt:anchor}),'reading-lookup');
  meaning.append(definition,lookupButton);
  const footer=node('div',null,'reading-footer');
  const prev=btn('上一个词',()=>select(index-1),'pg-secondary');
  const next=btn('下一个词',()=>index<section.ids.length-1?select(index+1):close());
  footer.append(prev,next);
  const head=node('div',null,'reading-head');
  head.append(title,position);
  const source=node('p',null,'reading-origin');
  const audio=WordWorldPronunciation;
  panel.append(head,source,text,voice,controls,meaning);
  body.append(tabs,panel,footer);
  const id=()=>section.ids[index];
  const references=()=>library.references(id(),section.group);
  let anchor='';
  function paint(){
   audio.stop();
   const cue=library.context(id(),order[alternative],section.group);
   const context=library.surroundings(id(),order[alternative],section.group);
   anchor=cue.before+cue.target+cue.after;
   excerpt(text,cue,expanded?context:null);

   const label=expanded&&context?'朗读整段':'朗读原句';
   const player=audio.controls({example:text.textContent,exampleLabel:label});
   voice.replaceChildren(player);
   const entry=usage(id(),references()[order[alternative]],cue);
   definition.textContent=entry?entry.pos+' '+entry.sense:'常见义 · '+word(id()).meaning;
   const note=phraseNote(id(),cue,entry);
   if(note)voice.prepend(note);
   more.hidden=!context;
   more.textContent=expanded?'收起上下文':'展开上下文';
   more.setAttribute('aria-expanded',String(expanded));
   source.textContent=[word(id()).phonetic,section.group&&!alternative?'每日精选 · 同篇选读':'真题原句'].filter(Boolean).join(' · ');
   const count=references().length;
   swap.hidden=count<2;
   swap.textContent='换一句 '+(alternative+1)+' / '+count;
   controls.hidden=more.hidden&&swap.hidden;
   if(document.activeElement===swap||document.activeElement===more)text.scrollIntoView({block:'nearest'});
  }
  function select(i){
   index=i;
   order=section.group?references().map((_,i)=>i):api.exampleOrder(id());
   alternative=0;
   title.textContent=id();
   position.textContent=(i+1)+' / '+section.ids.length;
   prev.disabled=i===0;
   next.textContent=i<section.ids.length-1?'下一个词':'读完返回';
   document.getElementById('pg-progress').style.width=(i+1)*100/section.ids.length+'%';
   paint();
   window.scrollTo(0,0);
   title.focus({preventScroll:true});
  }
  function choose(item){
   section=item;
   for(const [i,tab] of [...tabs.children].entries())tab.setAttribute('aria-pressed',String(options[i]===section));
   select(0);
  }
  if(options.length===1)tabs.hidden=true;
  else for(const item of options)tabs.append(btn(item.title,()=>choose(item),'reading-tab'));
  choose(section);
 }
 window.WordWorldReading={excerpt,collections,open,phraseNote,phrase,usage};
})();

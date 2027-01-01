(function(root){
 'use strict';
 const R=root.WordWorldWordRecall,reading=root.WordWorldReading,audio=root.WordWorldPronunciation;
 const written=R.catalog(root.WordWorldExamLibrary,reading.usage);
 const spoken=R.listeningCatalog(written,audio.recording);
 const $=id=>document.getElementById(id);
 const names={exact:'独立写出',hint:'提示后写出',form:'词形有差异',different:'用词有差异',pass:'未想起'};
 const when=at=>{
  const d=new Date(at);
  return (d.getMonth()+1)+' 月 '+d.getDate()+' 日 '+[d.getHours(),d.getMinutes()].map(n=>String(n).padStart(2,'0')).join('∶');
 };
 function mount({body,header,open,node,btn,read,word,saveState}){
  let listening=false,catalog=written;
  const state=(voice=listening)=>voice?read().dictation:read().wordRecall;
  const plan=(voice=listening)=>R.plan(voice?spoken:written,read().progress,state(voice),Date.now(),read().evidence);
  const modeTitle=()=>listening?'听音拼写':'真题填词';
  const inProgress=()=>state()?.round;
  let screen,locked=false,dirty=false,timer,revision=0,pending=Promise.resolve(),message;
  const small=text=>node('p',text,'wr-small');
  const card=()=>node('section',null,'wr-card');
  const action=(label,id,fn,cls='wr-primary')=>{
   const b=btn(label,fn,cls);
   b.id='wr-'+id;
   return b;
  };
  function page(kind,title,meta,progress=0){
   clearTimeout(timer);
   dirty=false;
   screen=kind;
   header(modeTitle(),progress);
   $('pg-close').setAttribute('aria-label',(kind==='home'?'退出':'返回')+modeTitle());
   body.dataset.mode='word-recall';
   body.classList.remove('paper-large');
   const head=node('div',null,'wr-head');
   const h=node('h2',title);
   h.tabIndex=-1;
   head.append(h);
   if(meta)head.append(node('span',meta));
   body.append(head);
   message=node('div',null,'wr-message');
   message.id='wr-status';
   message.setAttribute('role','status');
   open();
   window.scrollTo(0,0);
   h.focus({preventScroll:true});
  }
  function alert(text){
   message.textContent=text;
   message.classList.add('wr-error');
   message.scrollIntoView({block:'nearest'});
  }
  // Serialize autosaves and commits. A prompt, its hint and its first response
  // advance together. A stale or failed write cannot reveal an answer.
  function change(transform,after){
   if(locked)return;
   clearTimeout(timer);
   const request=++revision;
   if(after){locked=true;body.inert=true;}
   pending=pending.then(async()=>{
    if(!after&&request!==revision)return;
    const before=state(),next=transform(before);
    if(!next)throw Error('Invalid practice step');
    await saveState(before,next,listening);
    if(request===revision&&!after){
     dirty=false;
     message.classList.remove('wr-error');
     message.textContent='草稿已保存';
    }
   }).then(()=>{
    if(!after)return;
    locked=false;
    body.inert=false;
    after();
   }).catch(error=>{
    if(request!==revision)return;
    locked=false;
    body.inert=false;
    alert(error.code==='STALE'?'另一页面已修改记录。请刷新后再练。':'未能保存，请检查存储空间后重试。');
    const actions=node('div',null,'wr-row');
    if(error.code!=='STALE')actions.append(btn('重试保存',()=>change(transform,after),'wr-secondary'));
    if(dirty&&$('wr-input')){
     actions.append(btn('放弃未存输入',()=>{
      actions.replaceChildren(btn('保留输入',()=>{actions.replaceChildren();$('wr-input').focus();},'wr-link'),
       btn('确认放弃本次输入',home,'wr-secondary'));
     },'wr-link'));
    }
    message.append(actions);
   });
  }
  function saveDraft(after){
   const field=$('wr-input');
   if(!field||!dirty){
    if(after)after();
    return;
   }
   const text=field.value;
   change(s=>R.draft(s,text),after);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)saveDraft();});
  root.addEventListener('pagehide',()=>saveDraft());
  root.addEventListener('resize',()=>{
   if(document.activeElement?.id!=='wr-input')return;
   const check=$('wr-check');
   if(!check||innerHeight<235)return;
   const overlap=check.getBoundingClientRect().bottom-innerHeight+12;
   if(overlap>0)window.scrollBy(0,overlap);
  });
  function summary(voice=false){
   const current=state(voice),r=current?.round,s=R.summary(current);
   if(r)return {priority:6,label:r.index===r.items.length?'查看本组小结':'继续第 '+(r.index+1)+(voice?' 项':' 句')};
   const {items,focus}=plan(voice),n=items.length;
   if(!n)return {priority:0,label:s.next>Date.now()&&s.count?'下一次 · '+when(s.next):
    voice?'听原声，写出学过的词':'用学过的词补全真题原句'};
   const label=s.ready?s.ready+' 个词到期 · 每组最多 4 项':
    voice?'真人原声 · 本组 '+n+' 项':'从已学词中选出 '+n+' 句';
   const reason={
    hint:voice?'上次用过提示，再凭声音拼一次':'上次用过提示，试着独立写出',
    pass:'上次没想起，趁这次复测再试一次',
    form:'上次词形有差异，留意原文的形式',
    different:voice?'再听一次，核对上次有差异的拼写':'回到原句，核对上次有差异的用词',
    exact:voice?'间隔复测，听听能否独立拼出':'间隔复测，看看还能否独立写出',
    meaning:voice?'词义能想起了，听原声试试拼写':'能想起词义了，试试放回原句写',
    weak:voice?'上次回想费力，听原声再拼一遍':'上次回想费力，回到熟悉的语境'
   }[focus];
   const priority=!focus?0:focus==='weak'?1:focus==='meaning'?2:focus==='exact'?3:4;
   return {label,priority,reason};
  }
  function home(){
   const r=inProgress(),info=R.summary(state()),next=r?null:plan();
   const hasItems=r||next.items.length,unit=listening?' 项':' 句';
   page('home',listening?'听原声，写出单词':'把学过的词写出来');
   const hero=card();
   hero.classList.add('wr-launch');
   const heading=r?r.index===r.items.length?'这一组已写完':'继续上次的练习':
    hasItems?'本组 '+next.items.length+unit:info.count?'这轮练完了':'先学几个有真题例句的词';
   hero.append(node('strong',heading));
   if(r){
    hero.append(node('p','已对照 '+r.answers.length+' / '+r.items.length+unit+'。进度和提示已保留。'),
     action(r.index===r.items.length?'看本组小结':'继续练习','resume',practice));
   }else if(hasItems){
    const due=next.items.filter(t=>state()?.records[t.word]).length;
    const weak=next.items.filter(t=>!state()?.records[t.word]&&['hard','again'].includes(read().progress[t.word]?.lastRating)).length;
    const focus=[due?'间隔复测 '+due+unit:'',weak?'上次没想起或费力 '+weak+unit:''].filter(Boolean);
    const task=listening?'听真人录音，可以慢放或重听。写完后对照真题原句。':'根据中文和上下文，写出原文里的英文。';
    hero.append(node('p',focus.length?focus.join(' · '):task),
     action(listening?'开始听写':'开始填词','start',()=>change(s=>R.begin(s,next),practice)));
   }else{
    const help=listening?'已学词有匹配的真人发音和真题原句时，就能在这里听写。':'在「今日」学过的词有合适的真题原句时，就能在这里练习。';
    hero.append(node('p',info.count?'下次可练时间为 '+when(info.next)+'。':help));
   }
   body.append(hero,message);
   if(info.count){
    const data=card();
    data.append(node('strong',listening?'隔日听写':'隔日写词'),node('p',info.delayed?
     info.delayed+' 个复测词中，'+info.exact+' 个没用提示就写出了原词，其中 '+info.switched+' 个换了例句。':
     '还没有间隔满 24 小时的复测。'),small('每个词只看最近一次初答。看过提示和当场订正都不计入独立写出。'));
    body.append(data);
    if(hasItems){
     const older=node('details',null,'wr-past');
     older.append(node('summary','查看练过的词'));
     older.ontoggle=()=>{if(older.open&&!older.querySelector('.wr-history'))history(older);};
     body.append(older);
    }else history(body);
   }else{
    const note=card();
    if(listening){
     note.append(node('strong','先听，再写，最后跟读'),node('p','重听和慢放不算提示。需要区分同音词时可以看原句，和首字母一样记为用过提示。'));
    }else{
     note.append(node('strong','先试着写，再看原文'),node('p','想不起时可以看首字母。对照原文后，留意搭配、时态和单复数。'),
      small('只核对原文写法。其他表达也可能合适。'));
    }
    body.append(note);
   }
   body.append(small(listening?'听写单独记录，不影响真题填词、词卡计划和原卷成绩。':'填词和词卡分开记录，练习不会改变词卡复习时间和原卷成绩。'));
  }
  function history(host){
   const rows=Object.entries(state().records).sort(([,a],[,b])=>b.at-a.at);
   const box=node('section',null,'wr-history');
   const list=node('div');
   let count=0;
   const show=()=>{
    for(const [id,record] of rows.slice(count,count+12)){
     const entry=node('details');
     const title=node('summary');
     title.append(node('strong',id),node('span',names[record.outcome]));
     const item=catalog.get({word:id,key:record.key});
     entry.append(title);
     if(item){
      const p=node('p',null,'wr-text');
      reading.excerpt(p,item.cue);
      entry.append(p,small(item.entry?.sense||word(id)?.meaning));
     }
     const due=R.due(record);
     if(listening&&item)entry.append(audio.controls({word:id,cueKey:item.key,pos:item.entry?.pos,sense:item.entry?.sense}));
     entry.append(small(due<=Date.now()?'已到复测时间':(listening?'下次听写 · ':'下次填词 · ')+when(due)));
     list.append(entry);
    }
    count+=12;
    more.hidden=count>=rows.length;
   };
   const more=action('查看更多','more',show,'wr-secondary');
   if(host===body)box.append(node('h3','最近练过'));
   box.append(list,more);
   host.append(box);
   show();
  }
  function practice(){
   const r=inProgress();
   if(!r)return home();
   if(r.index===r.items.length)return result(r);
   const item=r.items[r.index],source=catalog.get(item),response=r.answers[r.index];
   const prior=r.items.filter(t=>!t.retry).length;
   const position=item.retry?(r.index+1-prior)+' / '+(r.items.length-prior):(r.index+1)+' / '+prior;
   page('task',response?'对照原句':item.retry?'再写一次':listening?'听录音，写英文':'补全真题原句',position,100*r.answers.length/r.items.length);
   if(!source||!read().progress[item.word]){
    body.append(small('本组有已更新的原句。已提交的结果会保留。'),message,
     action('结束这一组','stop',()=>change(s=>({records:s.records}),home)));
    return;
   }
   if(response)feedback(source,response,item.retry);
   else prompt(source,r,item.retry);
  }
  function prompt(source,r,retry){
   const cue=source.cue;
   if(retry)body.append(small('这次只做订正，保留第一次的结果。'));
   const block=card(),text=node('p',null,'wr-text');
   text.lang='en';
   const gap=node('span','　','wr-blank');
   gap.setAttribute('role','img');
   gap.setAttribute('aria-label','blank');
   text.append(cue.before,gap,cue.after);
   const phraseNote=source.entry||reading.phrase(source.word,cue);
   const meaning=source.entry?.sense||phraseNote?.meaning||word(source.word)?.meaning;
   if(listening){
    const player=root.WordWorldShadowing.listenButton('重听',audio.url(source.clip),source.clip,message);
    const slow=btn('慢速',()=>player.play(0.78),'wr-secondary');
    const line=node('div',null,'voice-prompt');
    line.append(player.button,slow);
    const more=node('details',null,'voice-context');
    const clue=node('summary',r.context?'原句线索 · 已用提示':'看原句区分同音词 · 计为提示');
    more.open=!!r.context;
    // Save the support before showing it, even if the learner closes the
    // sentence or leaves the round before submitting the spelling.
    if(!r.context)clue.onclick=event=>{
     event.preventDefault();
     change(s=>R.contextHint(s,input.value),()=>{
      practice();
      body.querySelector('.voice-context summary')?.focus({preventScroll:true});
     });
    };
    more.append(clue);
    if(r.context)more.append(text);
    block.append(line,more);
    if(!r.draft&&!r.hint&&!r.context)player.play();
   }else block.append(text);
   if(!listening&&meaning&&!/[a-z]/i.test(meaning)){
    const label=source.entry?'句中义':phraseNote?'搭配义':'常见义';
    block.append(node('p',label+' · '+meaning,'wr-clue'));
   }
   body.append(block);
   const form=node('form',null,'wr-form'),input=node('input');
   const label=node('label',null,'wr-label');
   const phrase=cue.target.includes(' ');
   label.append(node('strong',listening?(phrase?'写出听到的词组':'写出听到的单词'):phrase?'写出原文词组':'写出原文中的词'));
   input.id='wr-input';
   input.type='text';
   input.maxLength=R.maxLength;
   input.lang='en';
   input.autocomplete='off';
   input.autocapitalize='none';
   input.setAttribute('autocorrect','off');
   input.spellcheck=false;
   input.enterKeyHint='done';
   input.value=r.draft;
   input.placeholder=listening?'输入英文':phrase?'注意搭配和原句里的词形':'注意词形、时态和单复数';
   input.addEventListener('input',()=>{
    clearTimeout(timer);
    message.textContent='';
    message.classList.remove('wr-error');
    dirty=true;
    revision++;
    timer=setTimeout(()=>saveDraft(),450);
   });
   label.append(input);
   const submit=value=>{
    if(!R.check(source,value,r.hint)){
     alert('请先写下英文，或点「没想起」看原句。');
     input.focus();
     return;
    }
    change(s=>R.answer(s,source,value,read().progress,Date.now(),state(!listening)),practice);
   };
   const compare=action(listening?'核对拼写':'对照原句','check',null);
   compare.type='submit';
   form.onsubmit=event=>{event.preventDefault();submit(input.value);};
   const more=node('div',null,'wr-row');
   if(r.hint){
    const first=cue.target.split(' ').map(token=>token[0]+'…').join(' ');
    const shown=node('p','首字母 · '+first,'wr-given');
    shown.setAttribute('role','status');
    more.append(shown);
   }else more.append(action('看首字母','hint',()=>change(s=>R.hint(s,input.value),practice),'wr-secondary'));
   more.append(action('没想起','pass',()=>submit(null),'wr-link'));
   form.append(label,message,compare,more);
   body.append(form);
  }
  function feedback(source,a,retry){
   const box=card(),target=source.cue.target;
   const diff=a.typed&&R.spellingChange(a.typed,target);
   const verdict=diff&&a.outcome==='different'?'拼写对照':names[a.outcome];
   const title=node('div',null,'wr-verdict');
   title.dataset.exact=String(a.outcome==='exact');
   title.append(node('strong',retry?(a.outcome==='exact'?'这次写出来了':'再核对一次'):verdict),
    node('span',retry?'当场订正':a.delayed?'隔日复测':'本次练习'));
   box.append(title);
   if(diff){
    const comparison=node('div',null,'wr-compare');
    for(const [label,change] of [['你写的',diff.typed],['原文',diff.target]]){
     const line=node('div'),term=node('span');
     term.lang='en';
     term.append(diff.left,node('b',change),diff.right);
     line.append(node('small',label),term);
     comparison.append(line);
    }
    box.append(comparison);
   }else if(a.typed&&a.outcome!=='exact'&&a.outcome!=='hint')box.append(node('p','你写的是 '+a.typed,'wr-answer'));
   const original=node('p',null,'wr-text');
   reading.excerpt(original,source.cue);
   box.append(original);
   const sentence=original.textContent;
   const lesson=node('div',null,'wr-lesson');
   const note=source.entry;
   const match=note?null:reading.phrase(source.word,source.cue);
   const gloss=note?note.meaning:match?match.meaning:'常见义 · '+word(source.word).meaning;
   if(note&&note.sense!==note.meaning)lesson.append(node('span',target+' · '+note.pos+' '+note.sense));
   lesson.append(node('strong',note?.chunk||match?.text||target),node('span',gloss));
   if(note?.tip)lesson.append(node('p',note.tip));
   if(a.outcome==='form'){
    lesson.append(node('p','词条是 '+source.word+'，原文用 '+target+'。再看主语、时态或单复数。'));
   }else if(diff){
    lesson.append(node('p',diff.typed.length===2?'留意标出字母的先后顺序。':'对照标出的位置，再遮住原文拼一次。'));
   }else if(a.outcome==='different'){
    lesson.append(node('p',listening?'这段录音对应原句里的 '+target+'。可以再听一次，留意它的拼写。':'这里核对的是原文的 '+target+'。其他表达是否合适，还要看整句意思。'));
   }else if(!note&&a.outcome!=='exact'){
    lesson.append(node('p','连着空格前后的词一起读，再试着写出原句里的形式。'));
   }
   box.append(lesson,audio.controls({word:source.word,cueKey:source.key,pos:note?.pos,sense:note?.sense,example:sentence,exampleLabel:'朗读原句'}));
   const r=inProgress();
   const next=action(r.index+1<r.items.length?(listening?'下一条':'下一句'):'查看小结','next',()=>change(R.advance,practice));
   body.append(box,message,next);
  }
  function result(r){
   const stats=R.stats(r);
   page('summary',listening?'本组听写完成':'本组填词完成','',100);
   const unit=listening?' 项':' 句';
   const box=card();
   box.classList.add('wr-launch');
   box.append(node('strong','独立写出 '+stats.exact+' / '+stats.total+unit),
    node('p',stats.delayed?'其中隔日复测 '+stats.delayed+unit+'，独立写出 '+stats.delayedExact+unit+'。':'间隔至少一天后再写，才能看到隔日复测结果。'));
   if(stats.corrections)box.append(node('p','当场订正 '+stats.corrections+unit+'，其中 '+stats.corrected+unit+'没看提示就写出了原词。'));
   body.append(box,message);
   if(R.repair(state()))body.append(action((listening?'再听一遍 · ':'遮住再写 · ')+(stats.total-stats.exact)+unit,'repair',()=>change(R.repair,practice)));
   body.append(action('完成并返回','finish',()=>change(R.finish,home),stats.total>stats.exact&&!stats.corrections?'wr-secondary':'wr-primary'));
   const list=node('div',null,'wr-recap');
   for(const [i,item] of r.items.entries()){
    if(item.retry)continue;
    const row=node('div');
    const source=catalog.get(item);
    const text=node('div');
    text.append(node('strong',source?.entry?.chunk||source?.cue.target||item.word),
     small(source?.entry?.meaning||word(item.word)?.meaning));
    const verdict=node('span',names[r.answers[i].outcome]);
    const retry=r.items.findIndex(t=>t.retry&&t.word===item.word);
    if(retry>=0){
     const outcome=r.answers[retry].outcome;
     verdict.append(node('small',outcome==='exact'?'订正时独立写出':'订正 · '+names[outcome],'wr-correction'));
    }
    row.append(text,verdict);
    list.append(row);
   }
   body.append(list,small('保留第一次的结果。没写出的词到期后优先练，词卡计划保持不变。'));
  }
  function goBack(){
   if(body.dataset.mode!=='word-recall')return false;
   if(locked)return true;
   if(screen==='home')return false;
   saveDraft(home);
   return true;
  }
  return {open(voice=false){
   listening=voice;
   catalog=voice?spoken:written;
   home();
  },summary,goBack};
 }
 root.WordWorldWordRecallUI={mount};
})(window);

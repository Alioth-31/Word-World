
/* Shared read models for the local learning and club workspaces. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./word-topics.js'):root.WordWorldTopics);if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldCycle=api;})(typeof window==='undefined'?null:window,function(groups){
 'use strict';
 function topics(words,progress={}){const ids=new Set(words.map(w=>w.word));return groups.filter(g=>g.words.every(id=>ids.has(id))).map(g=>({...g,learned:g.words.filter(id=>Object.hasOwn(progress,id)).length}));}
 function favorites(raw,words){const ids=new Set(words.map(w=>w.word));return [...new Set(Array.isArray(raw)?raw:[])].filter(id=>ids.has(id));}
 function taskSummary(p={},daily={},goal=0){const tasks=Array.isArray(p.tasks)?p.tasks:[],review=tasks.filter(t=>t.review||t.due).length,fresh=tasks.filter(t=>t.kind==='word'&&!t.review&&!t.due).length,usage=tasks.length-review-fresh;return {review,fresh,usage,total:tasks.length,seconds:Math.max(0,Number(p.seconds)||0),progress:goal>0?Math.min(100,Math.max(0,(Number(daily.new)||0)/goal*100)):0};}
 function activity(daily={},today=new Date()){const days=[];for(let i=6;i>=0;i--){const d=new Date(today);d.setDate(d.getDate()-i);const id=d.toLocaleDateString('sv-SE'),r=daily[id]||{},fresh=Math.max(0,Number(r.new)||0),review=Math.max(0,(Number(r.reviews)||0)-fresh);days.push({id,label:d.getDate(),fresh,review,total:fresh+review});}return {days,active:days.filter(d=>d.total>0).length,fresh:days.reduce((s,d)=>s+d.fresh,0),review:days.reduce((s,d)=>s+d.review,0)};}
 // An editable roster is cosmetic. Missing or no longer stable players remain visible as rotation candidates.
 function lineup(raw,cards){const byId=new Map(cards.map(c=>[c.id,c])),seen=new Set();return (Array.isArray(raw)?raw:[]).filter(id=>byId.has(id)&&!seen.has(id)&&seen.add(id)).slice(0,11).map(id=>byId.get(id));}
 function honors(t={}){const c=t.career||{},archive=t.archive||[];return [
  {id:'debut',title:'职业首秀',desc:'完成首场有效比赛',count:c.played||0,target:1},
  {id:'scorer',title:'锋线新星',desc:'累计完成 5 次学习进球',count:c.goals||0,target:5},
  {id:'creator',title:'中场指挥官',desc:'累计完成 5 次复习助攻',count:c.assists||0,target:5},
  {id:'keeper',title:'关键先生',desc:'获得 3 次关键扑救',count:c.saves||0,target:3},
  {id:'season',title:'赛季完赛',desc:'完成一个七场赛季',count:archive.length,target:1},
  {id:'promotion',title:'晋级纪念',desc:'首次晋级',count:archive.filter(a=>a.promoted).length,target:1}
 ].map(a=>({...a,earned:a.count>=a.target}));}
 return {topics,favorites,taskSummary,activity,lineup,honors};
});

/* @include app/js/sentence-skills.js */
/* @include app/js/lexical-depth.js */
/* @include app/js/sense-corpus.js */
window.WordWorldBundledSenseCorpus={
  "schema": 1,
  "inventory": "ww-sense-v1",
  "corpus": "2024—2025 英语一阅读 A 四篇·公开转载初标试点",
  "documents": [
    {
      "id": "2024-t2",
      "year": 2024,
      "section": "reading-a",
      "source": "https://english.deyideyi.com/papers/2024-eng1/text2/",
      "sha256": "b1371d34fa9c6396e4ee3e8787743a38aeb973190cde99c9434471972534b012",
      "tokens": 423
    },
    {
      "id": "2025-t1",
      "year": 2025,
      "section": "reading-a",
      "source": "https://english.deyideyi.com/papers/2025-eng1/text1/",
      "sha256": "d160b1a30ca473d9574be4cbc6b4700bea825e7d0f0f1f2a6783b7fe53e436e1",
      "tokens": 423
    },
    {
      "id": "2025-t3",
      "year": 2025,
      "section": "reading-a",
      "source": "https://cdn.download.chinakaoyan.com/wwwfile/2024/20241222101711.pdf",
      "sha256": "9ec910ca81e33808a8391a452b1892710f4371d69f06de6abf4efd9405f1a021",
      "tokens": 404
    },
    {
      "id": "2025-t4",
      "year": 2025,
      "section": "reading-a",
      "source": "https://cdn.download.chinakaoyan.com/wwwfile/2024/20241222101711.pdf",
      "sha256": "2012baabfbed47deed3ba0aceb756176f99f5ddedb4e59460f43fd5dc9605a93",
      "tokens": 528
    }
  ],
  "rows": [
    {
      "doc": "2024-t2",
      "word": "account",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2024-t2",
      "word": "subject",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2024-t2",
      "word": "claim",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2024-t2",
      "word": "decline",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2024-t2",
      "word": "fine",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2024-t2",
      "word": "appeal",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2024-t2",
      "word": "observe",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2024-t2",
      "word": "bear",
      "candidates": 1,
      "counts": {
        "birth": 1
      }
    },
    {
      "doc": "2024-t2",
      "word": "draw",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2024-t2",
      "word": "rate",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2024-t2",
      "word": "hold",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2024-t2",
      "word": "figure",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2024-t2",
      "word": "issue",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2024-t2",
      "word": "maintain",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2024-t2",
      "word": "benefit",
      "candidates": 1,
      "counts": {
        "advantage": 1
      }
    },
    {
      "doc": "2024-t2",
      "word": "approach",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2024-t2",
      "word": "significant",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2024-t2",
      "word": "evidence",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2024-t2",
      "word": "conduct",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2024-t2",
      "word": "address",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t1",
      "word": "account",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t1",
      "word": "subject",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t1",
      "word": "claim",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t1",
      "word": "decline",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t1",
      "word": "fine",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t1",
      "word": "appeal",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t1",
      "word": "observe",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t1",
      "word": "bear",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t1",
      "word": "draw",
      "candidates": 1,
      "counts": {
        "utilize": 1
      }
    },
    {
      "doc": "2025-t1",
      "word": "rate",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t1",
      "word": "hold",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t1",
      "word": "figure",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t1",
      "word": "issue",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t1",
      "word": "maintain",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t1",
      "word": "benefit",
      "candidates": 1,
      "counts": {
        "help": 1
      }
    },
    {
      "doc": "2025-t1",
      "word": "approach",
      "candidates": 1,
      "counts": {
        "method": 1
      }
    },
    {
      "doc": "2025-t1",
      "word": "significant",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t1",
      "word": "evidence",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t1",
      "word": "conduct",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t1",
      "word": "address",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t3",
      "word": "account",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t3",
      "word": "subject",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t3",
      "word": "claim",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t3",
      "word": "decline",
      "candidates": 1,
      "counts": {
        "decrease": 1
      }
    },
    {
      "doc": "2025-t3",
      "word": "fine",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t3",
      "word": "appeal",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t3",
      "word": "observe",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t3",
      "word": "bear",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t3",
      "word": "draw",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t3",
      "word": "rate",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t3",
      "word": "hold",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t3",
      "word": "figure",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t3",
      "word": "issue",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t3",
      "word": "maintain",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t3",
      "word": "benefit",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t3",
      "word": "approach",
      "candidates": 1,
      "counts": {
        "near": 1
      }
    },
    {
      "doc": "2025-t3",
      "word": "significant",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t3",
      "word": "evidence",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t3",
      "word": "conduct",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t3",
      "word": "address",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t4",
      "word": "account",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t4",
      "word": "subject",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t4",
      "word": "claim",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t4",
      "word": "decline",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t4",
      "word": "fine",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t4",
      "word": "appeal",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t4",
      "word": "observe",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t4",
      "word": "bear",
      "candidates": 1,
      "counts": {
        "excluded": 1
      }
    },
    {
      "doc": "2025-t4",
      "word": "draw",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t4",
      "word": "rate",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t4",
      "word": "hold",
      "candidates": 1,
      "counts": {
        "grasp": 1
      }
    },
    {
      "doc": "2025-t4",
      "word": "figure",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t4",
      "word": "issue",
      "candidates": 1,
      "counts": {
        "topic": 1
      }
    },
    {
      "doc": "2025-t4",
      "word": "maintain",
      "candidates": 1,
      "counts": {
        "preserve": 1
      }
    },
    {
      "doc": "2025-t4",
      "word": "benefit",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t4",
      "word": "approach",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t4",
      "word": "significant",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t4",
      "word": "evidence",
      "candidates": 1,
      "counts": {
        "support": 1
      }
    },
    {
      "doc": "2025-t4",
      "word": "conduct",
      "candidates": 0,
      "counts": {}
    },
    {
      "doc": "2025-t4",
      "word": "address",
      "candidates": 0,
      "counts": {}
    }
  ]
}
;
/* @include app/js/exam-practice.js */
/* @include app/js/context-transfer.js */
/* @include app/js/exam-passages.js */
(function(){'use strict';
 const E=window.WordWorldExamPractice;
 // Original short passages, not exam questions; targeted understanding and self-checked translation.
 const P=window.WordWorldExamPassages,passages=P.passages;
 function mount({read,skills,day,save,track,plan,study,onClose,contextPlan,nextContext,commitContext}){
  const $=id=>document.getElementById(id),dialog=$('exam-dialog'),body=$('exam-body');let tasks=[],index=0,session=[],startAt=0;read().passageHistory=P.normalize(read().passageHistory);
  const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;if(cls)el.className=cls;return el;};
  const button=(text,action,cls='exam-action')=>{const b=node('button',text,cls);b.type='button';b.onclick=action;return b;};
  const heading=(title,step)=>{$('exam-dialog-title').textContent=title;$('exam-step').textContent=step;body.replaceChildren();dialog.scrollTop=0;};
  const eligible=()=>E.ready(read().skills,read().transfer);
  const CT=window.WordWorldContextTransfer;
  const sentenceTypes=new Set(['syntax','logic','cloze']);
  function practiceTasks(sentenceOnly=false){const p=plan(),rows=p.skills.filter(s=>s.dimension&&(!sentenceOnly||sentenceTypes.has(s.dimension))),due=rows.filter(s=>s.due).sort((a,b)=>Date.parse(a.due)-Date.parse(b.due));const allDue=p.due.length+p.skills.filter(s=>s.due).length;let left=p.remaining;const out=[],used=new Set();for(const s of due){if(out.length>=6||out.length&&left<p.costs.abilityReview)break;out.push({id:'skill:'+s.id,kind:'skill',word:s.word,skillId:s.id,due:s.due});left-=p.costs.abilityReview;used.add(s.word);}if(!allDue)for(const s of rows.filter(s=>!s.due&&s.eligible)){const cost=p.costs.newAbility||p.costs.abilityReview;if(out.length>=6||left<cost)break;if(used.has(s.word))continue;out.push({id:'skill:'+s.id,kind:'skill',word:s.word,skillId:s.id});used.add(s.word);left-=cost;}return out;}
  function refresh(){const held=contextPlan(),ready=held.length+eligible().length,s=read();const timeLeft=plan().remaining,sentenceTasks=practiceTasks(true).length;$('sentence-start').disabled=!sentenceTasks;$('sentence-note').textContent=sentenceTasks?sentenceTasks+' 项可训练 · 主干、逻辑与完形':'先学习相关基础词或完成到期任务';$('exam-transfer-start').disabled=!ready||timeLeft<45;$('exam-transfer-note').textContent=held.length?held.length+' 项陌生语篇检测已安排':ready?(timeLeft<45?'今日预算已用完，保留待检测题':ready+' 项已具备延迟检测条件'):'练习成功满24小时后开放';const history=s.passageHistory;const profile=$('exam-ability-profile');profile.replaceChildren(node('h3','专项能力证据'),node('p','学习覆盖、延迟练习与保留题检测分别统计，不合成为考试预测分。'));for(const m of E.metrics(s.skills,s.evidence,s.transfer)){const row=node('div',null,'exam-metric');row.append(node('strong',m.label),node('b',`${m.started}/${m.total} 已练`),node('small',`延迟练习 ${m.correct}/${m.delayed} 正确 · 新句检测 ${m.transferCorrect}/${m.tested} 正确${m.tested<5?'（样本较少）':''}`));profile.append(row);}for(const m of CT.profile(s.contextTransfer)){const row=node('div',null,'exam-metric');row.append(node('strong',({meaning:'义项',syntax:'句法',logic:'逻辑'})[m.id]+' · 陌生语篇'),node('b',m.correct+'/'+m.total),node('small','首次检测 · 新语境复测 '+m.followCorrect+'/'+m.follow+(m.total<5?' · 样本较少':'')));profile.append(row);}const reading=node('div',null,'exam-metric');reading.append(node('strong','语篇阅读 · 首次作答'),node('b',history.reading.filter(r=>r.correct).length+'/'+history.reading.length),node('small','已核对主观题 '+history.self.length+'/'+passages.length*2+' 项 · 仅为自检完成记录'));profile.append(reading);const errors=s.transfer.filter(e=>!e.correct);if(errors.length){const detail=node('details'),summary=node('summary','保留题首次未通过 · '+errors.length+' 项'),list=node('div');for(const e of errors){const item=E.bank.find(x=>x.id===e.id);const r=s.skills[e.id];const repaired=r?.lastRating==='good'&&Date.parse(r.lastReviewed)>Date.parse(e.at);list.append(node('p',item.word+' · '+E.labels[item.dimension]+(repaired?' · 已重新练习（尚无新迁移证据）':' · 待巩固')));}detail.append(summary,list);profile.append(detail);}}
  function openTransfer(){if(contextPlan().length){openContextTransfer();return;}const p=plan();if(p.remaining<45){return;}const seen=new Set();tasks=eligible().filter(i=>!seen.has(i.word)&&seen.add(i.word)).slice(0,Math.min(6,Math.floor(p.remaining/45)));if(!tasks.length)return;index=0;session=[];dialog.showModal();showQuestion();}
  let saving=false,returnToSummary=null;
  const closeExam=$('exam-close');
  dialog.addEventListener('cancel',event=>{if(saving)event.preventDefault();});
  function openContextTransfer(limit=Infinity,afterClose=null){
   if(dialog.open)return;
   const selected=afterClose?[nextContext()].filter(Boolean):contextPlan().slice(0,limit);
   returnToSummary=afterClose;
   tasks=[];index=0;session=[];
   dialog.classList.add('context-check');
   dialog.showModal();
   showContext(selected,0);
  }
  function contextHeading(title,step){
   heading(title,step);
   const h=$('exam-dialog-title');
   h.tabIndex=-1;
   h.focus({preventScroll:true});
  }
  function leaveCheck(){
   return button(returnToSummary?'返回小结':'返回',()=>dialog.close());
  }
  function unavailable(){
   contextHeading('这道题暂不可用','新语境检测');
   body.append(node('p','学习计划已变化，本题未记录。'),leaveCheck());
  }
  function showContext(selected,i){
   const q=selected[i];
   if(!q&&session.length){
    contextHeading('陌生语篇检测完成','独立检测');
    body.append(node('p',session.length+' 项中答对 '+session.filter(r=>r.correct).length+' 项','exam-result'),
     node('p','新语境检测单独记录，不改变词汇记忆评分。'),leaveCheck());
    return;
   }
   if(!q||!contextPlan().some(x=>x.id===q.id)){unavailable();return;}
   const step=(i+1)+' / '+selected.length;
   contextHeading('陌生语篇检测',step+' · 独立阅读');
   const passage=node('div',q.text,'exam-passage-text');
   passage.lang='en';
   const prompt=node('p',q.question,'exam-passage-question');
   prompt.id='context-prompt';
   body.append(passage,prompt);
   const status=node('p','','exam-muted');
   status.setAttribute('role','status');
   const started=Date.now();
   let choice=null;
   const options=q.options.map((text,j)=>button(text,()=>choose(j),'exam-option'));
   const skip=button('没想出，确认后看解析并记录',()=>choose(-1),'exam-skip');
   const choices=[...options,skip];
   const confirm=button('确认提交',submit,'exam-action context-confirm');
   const later=button('稍后再做',()=>dialog.close(),'exam-skip');
   confirm.disabled=true;
   const group=node('div');
   group.setAttribute('role','radiogroup');
   group.setAttribute('aria-labelledby',prompt.id);
   choices.forEach((b,index)=>{
    b.setAttribute('role','radio');
    b.setAttribute('aria-checked','false');
    b.tabIndex=index===0?0:-1;
   });
   group.append(...choices);
   group.onkeydown=event=>{
    const index=choices.indexOf(event.target),count=choices.length;
    if(index<0||saving||event.altKey||event.ctrlKey||event.metaKey)return;
    const next={ArrowUp:(index+count-1)%count,ArrowLeft:(index+count-1)%count,
     ArrowDown:(index+1)%count,ArrowRight:(index+1)%count,Home:0,End:count-1}[event.key];
    if(next===undefined)return;
    event.preventDefault();
    choices[next].click();
    choices[next].focus();
   };
   body.append(group,status,confirm,later);
   function choose(j){
    if(saving)return;
    choice=j;
    choices.forEach(b=>{
     const checked=b===(j===-1?skip:options[j]);
     b.setAttribute('aria-checked',String(checked));
     b.tabIndex=checked?0:-1;
    });
    confirm.disabled=false;
    confirm.textContent=j===-1?'确认不会并记录':'确认提交';
    status.textContent='';
   }
   async function submit(){
    if(saving||choice===null||!confirm.isConnected)return;
    saving=true;
    const controls=[...choices,confirm,later,closeExam];
    controls.forEach(b=>b.disabled=true);
    status.textContent='正在保存…';
    let outcome;
    try{
     outcome=await commitContext(q,choice,Math.max(2,Math.min(180,(Date.now()-started)/1000)),!!returnToSummary);
    }finally{
     saving=false;
     controls.forEach(b=>b.disabled=false);
    }
    if(!dialog.open||!confirm.isConnected)return;
    if(outcome.kind==='retry'){
     status.className='context-warning';
     status.textContent='未保存。请清理设备空间后重试，已保留你的选择。';
     confirm.textContent='重试保存';
     confirm.focus();
     return;
    }
    if(outcome.kind==='unavailable'){unavailable();return;}
    if(outcome.kind!=='saved'){
     dialog.dataset.recheck='true';
     const existing=outcome.kind==='existing';
     contextHeading(existing?'该题已有记录':'无法确认保存结果',step+' · 核对记录');
     if(existing)body.append(passage,node('p',q.question),node('p','正确选项：'+q.options[q.correct]),node('p',q.explanation));
     body.append(node('p','请刷新查看最新记录，避免重复提交。','context-warning'),button('刷新记录',()=>location.reload()),leaveCheck());
     return;
    }
    const result=outcome.result;
    session.push(result);
    contextHeading('陌生语篇检测',step+' · 解析');
    body.append(passage,node('p',q.question,'exam-passage-question'),
     node('p',choice===-1?'本次选择：没想出':'你的选择：'+q.options[choice],'context-response'),
     node('p',result.correct?'理解正确':'正确选项：'+q.options[q.correct],'exam-result'),node('p',q.explanation),
     node('p',result.correct?'本次独立检测已保存':'相关专项已列入巩固任务','exam-muted'),
     returnToSummary?leaveCheck():button('继续',()=>showContext(selected,i+1)));
   }
  }
  function showQuestion(){const item=tasks[index];if(!item||plan().remaining<45){heading('迁移检测完成','独立保留题');body.append(node('p',`${session.filter(r=>r.correct).length} / ${session.length} 项目标答案正确`,'exam-result'),node('p','结果单独保存，不计作普通复习评分。未通过的专项提前进入待巩固；同一保留题只记一次首次提交。未匹配的同义表达不等于语言错误。'),button('返回今日',()=>dialog.close()));return;}
   const q=item.transfer;heading(E.labels[item.dimension],`${index+1} / ${tasks.length} · 延迟检测`);body.append(node('p',q.options?'目标词：'+item.word+' · '+q.cue:'填入本词库目标表达 · '+q.cue,'exam-cue'),node('p',q.prompt,'exam-prompt'));startAt=Date.now();let locked=false;const submit=response=>{if(locked)return;locked=true;const state=read(),p=state.skills[item.id],gap=Date.now()-Date.parse(p?.lastReviewed);if(gap<E.DAY||state.transfer.some(e=>e.id===item.id)){index++;showQuestion();return;}const correct=E.check(q,response),row={id:item.id,correct,at:new Date().toISOString(),gapMs:gap};state.transfer.push(row);window.WordWorldLexical.log(state,item,q,response,correct,'transfer',new Date(),gap);session.push(row);if(!correct&&Date.parse(p.due)>Date.parse(row.at))p.due=row.at;track('diagnostic',Math.max(2,Math.min(180,(Date.now()-startAt)/1000)));save();heading(E.labels[item.dimension],`${index+1} / ${tasks.length} · 核对`);body.append(node('p',q.prompt,'exam-prompt'),node('p',(correct?'目标答案正确':'参考答案：'+(q.options?q.options[q.correct]:q.answer)),'exam-result'),node('p',item.explanation));if(q.structure)body.append(node('p',q.structure,'sentence-structure'),node('p',q.note));body.append(button('继续',()=>{index++;showQuestion();}));};if(q.options){q.options.forEach((option,i)=>body.append(button(option,()=>submit(i),'exam-option')));}else{const form=node('form'),input=node('input');input.autocomplete='off';input.autocapitalize='none';input.spellcheck=false;input.setAttribute('aria-label','英文目标答案');input.required=true;const b=node('button','提交答案','exam-action');b.type='submit';form.onsubmit=e=>{e.preventDefault();if(input.value.trim())submit(input.value);};form.append(input,b);body.append(form);}body.append(button('不会，查看解析',()=>submit(q.options?-1:'—'),'exam-skip'));}
  function passageMenu(){heading('阅读与翻译微练习','原创语篇 · 非真题');body.append(node('p','每篇含两道阅读题、一个英译汉句子和一个受控写作任务。首次阅读作答单独记录，主观题只提供参考与核对清单。'));for(const p of passages){const history=read().passageHistory,n=history.reading.filter(r=>r.id.startsWith(p.id+':')).length,m=history.self.filter(r=>r.id.startsWith(p.id+':')).length;const entry=button(p.title+' · 阅读 '+n+'/2 · 自检 '+m+'/2',()=>{if(plan().remaining>=45)openPassage(p,0);},'exam-option');entry.disabled=plan().remaining<45;body.append(entry);}}
  function openPassage(p,part){const q=P.questions(p)[part];heading(p.title,`${part+1} / 4 · ${part===0?'篇章理解':'语境义项'}`);body.append(node('div',p.text,'exam-passage-text'),node('p',q.question,'exam-passage-question'));startAt=Date.now();let locked=false;for(const [i,o] of q.options.entries())body.append(button(o,()=>{if(locked)return;locked=true;const history=read().passageHistory,first=!history.reading.some(r=>r.id===q.id);if(first)history.reading.push({id:q.id,correct:i===q.correct,at:new Date().toISOString()});track('diagnostic',Math.max(2,Math.min(180,(Date.now()-startAt)/1000)));save();heading(p.title,`${part+1} / 4 · 阅读解析`);body.append(node('div',p.text,'exam-passage-text'),node('p',q.question,'exam-passage-question'),node('p','你的选择：'+o,'ui-response'),node('p',i===q.correct?'理解正确':'正确选项：'+q.options[q.correct],'exam-result'),node('p',q.explanation),node('p',first?'首次作答已记录':'本次为重复练习，不覆盖首次作答。','exam-muted'),button(part===0?'继续语境题':'继续翻译',part===0?()=>openPassage(p,1):()=>subjective(p,false)),button('返回语篇选择',passageMenu,'exam-skip')); },'exam-option'));body.append(button('返回语篇选择',passageMenu,'exam-skip'));}
  function subjective(p,writing){heading(p.title,writing?'4 / 4 · 写作输出':'3 / 4 · 英译汉');body.append(node('p',writing?p.writing:p.sentence,'exam-prompt'));const input=node('textarea');input.placeholder=writing?'先写出英文句子':'先写出完整中文译文';input.setAttribute('aria-label',writing?'英文句子':'中文译文');body.append(input);startAt=Date.now();body.append(button('核对参考答案',()=>{const answer=input.value.trim();if(!answer){input.focus();return;}track('diagnostic',Math.max(2,Math.min(180,(Date.now()-startAt)/1000)));save();heading(p.title,writing?'4 / 4 · 写作自检':'3 / 4 · 翻译自检');body.append(node('p','你的答案：'+answer),node('p','参考：'+(writing?p.sample:p.translation),'exam-result'));for(const c of writing?['目标搭配是否正确','词形、时态和主谓一致是否正确','句子是否完整并准确表达原意']:p.checks)body.append(node('p','• '+c));body.append(node('p','请逐项核对，不计算主观题正确率。','exam-muted'),button('已核对，'+(writing?'返回语篇选择':'继续写作'),()=>{const id=p.id+':'+(writing?'writing':'translation'),history=read().passageHistory;if(!history.self.some(r=>r.id===id))history.self.push({id,at:new Date().toISOString(),reviewed:true});save();if(writing)passageMenu();else subjective(p,true);}));}));body.append(button('不会，查看参考',()=>{input.value='（未作答）';body.querySelector('.exam-action').click();},'exam-skip'));}
  $('sentence-start').onclick=()=>{const tasks=practiceTasks(true);if(tasks.length)study(tasks);};$('exam-transfer-start').onclick=openTransfer;$('exam-passage-start').onclick=()=>{if(plan().remaining<45)return;dialog.showModal();passageMenu();};$('exam-close').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{
   const restoreFocus=returnToSummary;
   returnToSummary=null;
   dialog.classList.remove('context-check');
   const recheck=dialog.dataset.recheck==='true';
   delete dialog.dataset.recheck;
   tasks=[];session=[];onClose();restoreFocus?.(recheck);
  });return {refresh,openContextTransfer};
 }
 window.WordWorldExamPracticeUI={mount};
})();

/* @include app/js/lexical-depth-ui.js */
WWPreviewSkills.push(...WordWorldExamPractice.bank);
{const ids=new Set(WWPreviewSkills.map(s=>s.id));WWPreviewSkills.push(...WordWorldLegacyAbilities.filter(s=>!ids.has(s.id)));}
/* @include app/js/exam-difficulty.js */
/* @include app/js/passage-groups.js */
/* @include app/js/exam-papers-ui.js */
/* @data data/back-translation-phrases.json */
/* @data data/back-translation-guides.json */
/* @include app/js/back-translation.js */
/* @include app/js/back-translation-ui.js */
/* @include app/js/word-recall.js */
/* @include app/js/word-recall-ui.js */
/* @include app/js/word-lookup.js */
/* @data data/word-lookup.json */
/* @include app/js/word-lookup-ui.js */
(function(){'use strict';const M=window.WordWorldPassageGroups;
function mount({dailyRoute,renderDaily,startDaily,assignPassage,finishPassage,read,save,track,planning,onClose,baseDue,recapCount,startRecap,baseReview,recordBase,recordOutput,recordReading,relatedTraining,recordSelf,hasRelated,word,examInfo,studyExamWords,matchStart=()=>{},matchFinish=()=>null,matchStatus=()=>null,openRewards=()=>{},playerStatus=()=>null}){
 const $=id=>document.getElementById(id),dialog=$('pg-dialog'),body=$('pg-body'),data=()=>read().passageGroups;read().passageGroups=M.normalize(data());let group=null,record=null,started=0,sessionHighlight=null;const D=window.WordWorldExamDifficulty;
 const node=(tag,t,cls)=>{const e=document.createElement(tag);if(t!=null)e.textContent=t;if(cls)e.className=cls;return e;};
 const btn=(t,fn,cls='pg-button')=>{const b=node('button',t,cls);b.type='button';b.onclick=fn;return b;};
 const recallUI=WordWorldWordRecallUI.mount({body,header,open,node,btn,read,word,saveState:saveWordRecall});
 const translationUI=WordWorldBackTranslationUI.mount({body,header,open,node,btn,read,day,wordsOn,word,examInfo,saveEntry:saveTranslation});
 const papersUI=WordWorldExamPapersUI.mount({body,header,open,menu,node,btn,read,save,word,examInfo,study:studyExamWords,lookup:value=>lookupUI.open(value)});
 const all=()=>[...M.groups,...data().custom];const Path=window.WordWorldStudyPath;const route=()=>dailyRoute();
 function label(g){
  if(g.custom)return '本地语篇';
  if(g.examReference)return `原创练习 · 对应 ${g.examReference.year} 英语一 Text ${g.examReference.textNumber}`;
  return '原创语篇训练';
 }
 function header(label,progress=0){$('pg-close').setAttribute('aria-label','退出题组');WordWorldPronunciation.stop();$('pg-step').textContent=label;$('pg-progress').style.width=Math.min(100,Math.max(0,progress))+'%';body.replaceChildren();body.classList.remove('roadmap-enter');void body.offsetWidth;body.classList.add('roadmap-enter');body.dataset.mode=label.startsWith('词汇学习')?'learn':label.startsWith('主动提取')?'recall':'content';const match=matchStatus(group);$('pg-match-status').hidden=!match;$('pg-match-status').textContent=match||'';started=Date.now();}
 function persist(){save();refresh();}
 function bindDraft(input,key){record.drafts??={};input.value=record.drafts[key]||"";input.addEventListener("input",()=>{record.drafts[key]=input.value.slice(0,5000);save();});}
 function time(){const seconds=Math.max(2,Math.min(180,(Date.now()-started)/1000));record.activeSeconds=(record.activeSeconds||0)+seconds;track('diagnostic',seconds);}
 function refresh(){
  translationUI.refresh();
  const translation=WordWorldBackTranslation.totals(read().backTranslation,day());
  const recall=WordWorldWordRecall.summary(read().wordRecall);
  const listening=WordWorldWordRecall.summary(read().dictation);
  $('practice-caption').textContent=recall.pending?'继续填词':listening.pending?'继续听写':
   translation.pending?'继续回译':translation.due?translation.due+' 句待回译':
   recall.ready?recall.ready+' 词待复测':listening.ready?listening.ready+' 词待听写':'按需训练';
  const task=route(),pending=baseDue();
  const minutes=seconds=>'约 '+Math.max(1,Math.ceil(seconds/60))+' 分钟';
  const reviews=task.dueCount?task.dueCount+' 项到期 · ':'';
  const lesson=task.active?.lesson;
  const finished=lesson&&lesson.index===lesson.tasks.length;
  const skillOnly=lesson?.tasks.every(t=>t.kind==='skill');
  const phrases={
   resume:[finished?'上次的小结已保存':skillOnly?'继续用法专项':'继续上次学习',finished?'查看本组学习结果。':
    '第 '+((lesson?.index||0)+1)+' / '+(lesson?.tasks.length||0)+' 项 · 进度已保存',
    finished?'查看学习小结':skillOnly?'继续练习':task.review?'继续复习':'继续学习'],
   base:[task.review?'复习到期内容':task.tasks?.some(item=>item.kind==='skill')?'学习词义与用法':'学习新词',reviews+'本组 '+(task.tasks?.length||0)+' 项 · '+minutes(task.seconds),task.review?'开始复习':'开始学习'],
   practice:['有专项练习到期',task.practiceDue+' 项待练，完成后再安排新词。','去专项练习'],
   budget:['今天的时间已用完',task.dueCount?'还剩 '+task.dueCount+' 项，下次可继续。':'下次可继续学习新词。','浏览词库'],
   done:['今日基础词已完成',task.passageCount?'还有 '+task.passageCount+' 组语篇待练，可从练习入口打开。':'可继续浏览词库和真题，或做专项训练。','浏览词库'],
   unavailable:['学习记录需要恢复','可在设置里导出原始记录或恢复备份。','打开备份设置']
  };
  const [title,detail,action]=phrases[task.kind]||phrases.done;
  $('pg-home-title').textContent=title;
  const card=$('pg-home-title').parentElement;
  if(title.length>4)card.dataset.length=title.length>6?'long':'medium';
  else delete card.dataset.length;
  $('pg-home-meta').textContent=detail;
  $('pg-start').textContent=action;

  const n=recapCount();
  $('pg-recap-today').disabled=!n;
  $('pg-recap-note').textContent=n?n+' 个新词':'学后开放';
  $('pg-review-count').textContent=pending?pending+' 个单词':'暂无到期单词';
  $('pg-review').hidden=task.review||task.kind==='resume'||!pending;
  const metrics=Path.summary(all(),data().records,read().contextUnits||{});
  $('pg-personal-progress').textContent=metrics.complete+' 组语篇学习记录';
  $('path-archive-context').hidden=!metrics.studied;
  $('path-archive-context').textContent='已读 '+metrics.complete+' 组语篇 · 词块提取 '+metrics.correct+' / '+metrics.studied+' 正确';
  renderDaily(task);
 }
 function open(){if(!dialog.hidden)return;dialog.hidden=false;$('today').classList.add('pg-active');document.querySelector('.app').classList.add('pg-study-active');window.scrollTo(0,0);}
 function close(){WordWorldPronunciation.stop();save();dialog.hidden=true;$('today').classList.remove('pg-active');document.querySelector('.app').classList.remove('pg-study-active');group=null;record=null;onClose();}
 function review(){if(baseDue())baseReview(true,true);}
 function openPapers(mode){
  group=record=null;
  if(mode==='word-recall'||mode==='dictation')recallUI.open(mode==='dictation');
  else if(mode==='back-translation'||mode==='back-translation-history')translationUI.open(mode==='back-translation-history');
  else papersUI.show(typeof mode==='string'?mode:'');
 }
 function openReading(focus){
  group=null;
  record=null;
  WordWorldReading.open({body,header,open,close,node,btn,read,word,examInfo,day,wordsOn,focus:Array.isArray(focus)?focus:null,exampleOrder,lookup:value=>lookupUI.open(value)});
 }
 function menu(){
  group=null;record=null;header('练习资料');body.append(node('h2','真题与自导入语篇','pg-heading'));
  body.append(btn('历年真题 · '+WordWorldExamLibrary.years.length+' 套',openPapers));
  for(const item of data().custom)body.append(btn(item.title,()=>start(item),'pg-list-row'));
  body.append(btn('导入自己的语篇',()=>importView(),'pg-quiet'));
  open();
 }
 function importView(){
  header('本地导入');body.append(node('h2','创建题组','pg-heading'),node('p','粘贴你已有的英文语段，填写要学习的词块。原文与记录保存在本地。','pg-hint'));
  const fields=[['题组名称','input','如：2021 英语一 Text 2'],['英文原文','textarea','粘贴原文'],['重点词块','textarea','每行一个：英文原文词形 | 中文释义'],['参考译文（可选）','textarea','用于译文自检']];
  const values=[];for(const [label,tag,placeholder] of fields){const l=node('label',label,'pg-field'),i=node(tag);i.placeholder=placeholder;i.setAttribute('aria-label',label);l.append(i);body.append(l);values.push(i);}
  const err=node('p','','pg-error');err.setAttribute('role','status');body.append(err,btn('创建并开始',()=>{try{const [title,text,terms,translation]=values.map(x=>x.value),g=M.importGroup({title,text,terms,translation});data().custom.push(g);persist();start(g);}catch(e){err.textContent=e.message;}}),btn('返回题组',menu,'pg-quiet'));
 }
 function start(g){sessionHighlight=null;group=g;let r=data().records[g.id];assignPassage(g,r);if(!r)r=data().records[g.id]=M.fresh();else if(r.complete){const due=!!r.due&&Date.parse(r.due)<=Date.now();r=data().records[g.id]={...M.fresh(),first:r.first,rounds:r.rounds,due:r.due,last:r.last,assessment:r.assessment,memory:r.memory,reviewing:due,stage:due?'recall':'learn'};}record=r;matchStart(g,r);persist();open();show();}
 function show(){if(!group||!record)return menu();if(record.stage==='learn')learn();else if(record.stage==='recall')recall();else if(record.stage==='read')reading();else if(record.stage==='quiz')quiz();else if(record.stage==='translate')subjective(record.quizCorrect);else if(record.stage==='write')writing(record.quizCorrect,record.translationEntered===true);else finishView();}
 function next(stage){record.index=0;record.stage=stage;persist();show();}
 function advance(stage){record.index++;if(record.index>=group.cards.length){next(stage);return;}persist();show();}
 function markedExcerpt(cue){
  const p=node('p',null,'pg-context-cue');
  p.lang='en';
  p.append(document.createTextNode(cue.before),node('mark',cue.target),document.createTextNode(cue.after));
  return p;
 }
 function learn(){
  const c=group.cards[record.index];
  const cue=WordWorldWordContext.passageSentence(group.text,c.term);
  header('词汇学习 · '+(record.index+1)+'/'+group.cards.length,record.index/group.cards.length*40);
  body.append(node('p',label(group),'pg-kicker'),node('h2',c.term,'pg-word'));
  const status=playerStatus(c);
  if(status)body.append(node('small',status,'pg-player-status'));
  body.append(WordWorldPronunciation.controls({word:c.term}));
  const prompt=node('p',cue?'读原文，猜一猜高亮词块在这里的意思。':'先在脑中回忆含义','pg-hint');
  body.append(prompt);
  if(cue){
   const excerpt=markedExcerpt(cue);
   body.append(excerpt,WordWorldPronunciation.controls({example:excerpt.textContent}));
  }
  const reveal=btn('查看释义',()=>{
   reveal.remove();
   prompt.textContent='核对这里的用法，再回想自己猜出的意思。';
   const meaning=node('h3',c.meaning,'pg-meaning');
   meaning.tabIndex=-1;
   body.append(meaning);
   const excerpt=cue?cue.before+cue.target+cue.after:'';
   if(c.example&&!excerpt.toLowerCase().includes(c.example.toLowerCase())){
    const example=node('p',c.example,'pg-example');
    example.lang='en';
    body.append(node('small','另一处用法','pg-context-label'),example,WordWorldPronunciation.controls({example:c.example}));
   }
   const row=node('div',null,'pg-choice-row');
   for(const [text,correct] of [['没想起',false],['想起来了',true]]){
    row.append(btn(text,()=>{
     record.ratings[record.index]=correct;
     const seconds=Math.max(2,Math.min(180,(Date.now()-started)/1000));
     if(!recordBase(c,correct,seconds))time();
     else record.activeSeconds=(record.activeSeconds||0)+seconds;
     advance('recall');
    },correct?'pg-button':'pg-secondary'));
   }
   body.append(row);
   meaning.focus({preventScroll:true});
  });
  body.append(reveal);
 }
 function contextCue(c){
  const cue=WordWorldWordContext.passageSentence(group.text,c.term);
  if(!cue)return null;
  const p=node('p',M.cloze(cue.before+cue.target+cue.after,cue.target),'pg-context-cue');
  p.lang='en';
  return p;
 }
 function recallFeedback(i,c){
  const correct=record.answers[i],value=record.responses?.[i];
  body.querySelector('.pg-context-cue')?.remove();
  const result=node('p',correct?'已正确提取':'目标表达：'+c.term,correct?'pg-good':'pg-error');
  result.setAttribute('role','status');
  body.append(result);
  if(!correct&&typeof value==='string')body.append(node('p',value?'你的答案：'+value:'未能提取','pg-hint'));
  const cue=WordWorldWordContext.passageSentence(group.text,c.term);
  if(cue)body.append(markedExcerpt(cue));
  if(!correct){
   if(c.example)body.append(node('p',c.example,'pg-example'),WordWorldPronunciation.controls({example:c.example}));
   if(!record.repairs?.[i]){
    const f=node('form',null,'pg-form'),retry=node('input');
    retry.setAttribute('aria-label','重新输入目标表达');
    retry.autocomplete='off';
    retry.placeholder='再次输入目标表达';
    const go=node('button','确认并继续','pg-button');
    go.type='submit';
    const note=node('p','','pg-error');
    note.hidden=true;
    f.append(retry,go,note);
    f.onsubmit=e=>{
     e.preventDefault();
     if(M.check(c,retry.value)){
      record.repairs??=[];
      record.repairs[i]=true;
      advance('read');
     }else{
      note.hidden=false;
      note.textContent='请核对词形与拼写。';
     }
    };
    body.append(f);
   }
  }
  body.append(btn('继续',()=>advance('read'),correct?'pg-button':'pg-quiet'));
 }
 function recall(){const i=record.index,c=group.cards[i];header(`主动提取 · ${i+1}/${group.cards.length}`,40+i/group.cards.length*35);body.append(node('p','结合原文，提取目标英文词形或词块','pg-kicker'),node('h2',c.meaning,'pg-cue'));const cue=contextCue(c);if(cue)body.append(cue);if(typeof record.answers[i]==='boolean'){recallFeedback(i,c);return;}const form=node('form',null,'pg-form'),input=node('input');input.setAttribute('aria-label','英文答案');input.autocomplete='off';input.autocapitalize='none';input.spellcheck=false;input.placeholder='输入英文';bindDraft(input,'recall:'+i);const submit=node('button','提交','pg-button');submit.type='submit';form.append(input,submit);let locked=false;const answer=value=>{if(locked)return;locked=true;const correct=M.check(c,value);record.answers[i]=correct;record.responses??=[];record.responses[i]=value.slice(0,500);delete record.drafts['recall:'+i];recordOutput(c,group.id,correct);time();persist();form.remove();skip.remove();recallFeedback(i,c);};form.onsubmit=e=>{e.preventDefault();if(input.value.trim())answer(input.value.trim());};const skip=btn('不会，查看答案',()=>answer(''),'pg-quiet');body.append(form,skip);}
 function passage(interactive=false){const p=node('div',null,'pg-passage');if(!interactive){p.textContent=group.text;return p;}const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),terms=group.cards.slice().sort((a,b)=>b.term.length-a.term.length);const pattern=new RegExp('\\b('+terms.map(c=>esc(c.term)).join('|')+')\\b','gi');let last=0;for(const match of group.text.matchAll(pattern)){p.append(document.createTextNode(group.text.slice(last,match.index)));const c=terms.find(x=>x.term.toLowerCase()===match[0].toLowerCase()),b=btn(match[0],()=>{const gloss=$('pg-inline-gloss');gloss.replaceChildren(node('strong',c.term),node('span',c.meaning));gloss.hidden=false;},'pg-inline-word');p.append(b);last=match.index+match[0].length;}p.append(document.createTextNode(group.text.slice(last)));return p;}
 function reading(){
  header('阅读语篇',78);body.append(node('p',label(group),'pg-kicker'),node('h2',group.title,'pg-heading'),passage(true));
  const gloss=node('div',null,'pg-inline-gloss');gloss.id='pg-inline-gloss';gloss.hidden=true;gloss.setAttribute('aria-live','polite');
  body.append(gloss,node('p','点击标出的词块查看释义。','pg-hint'),btn('读完，检验理解',()=>{time();next('quiz');}));
 }
 function quiz(){header('语境理解',90);body.append(passage());if(group.custom){body.append(node('p','用中文概括语段主旨或翻译原文，再与自己的参考译文核对。','pg-hint'));subjective(null);return;}if(typeof record.quizCorrect==='boolean'){body.append(node('p',record.quizCorrect?'理解正确':'参考答案：'+group.options[group.correct],record.quizCorrect?'pg-good':'pg-error'),node('p',group.explanation,'pg-example'));if(!record.quizCorrect&&Number.isInteger(record.quizChoice))body.append(node('p','你的选择：'+group.options[record.quizChoice],'pg-hint'));afterQuiz(record.quizCorrect);return;}body.append(node('h3',group.question,'pg-question'));let locked=false;for(const [i,o] of group.options.entries())body.append(btn(o,()=>{if(locked)return;locked=true;const correct=i===group.correct;time();record.quizCorrect=correct;record.quizChoice=i;recordReading(group,correct);persist();header('语境解析',94);body.append(passage(),node('p',correct?'理解正确':'参考答案：'+group.options[group.correct],correct?'pg-good':'pg-error'),node('p',group.explanation,'pg-example'));if(!record.quizCorrect&&Number.isInteger(record.quizChoice))body.append(node('p','你的选择：'+group.options[record.quizChoice],'pg-hint'));afterQuiz(correct);},'pg-option'));}
 function afterQuiz(correct){if(!group.practiceId||typeof record.meaningCorrect==='boolean'){body.append(btn('继续翻译',()=>next('translate')));return;}body.append(btn('继续词义辨析',()=>{const p=WordWorldExamPassages.passages.find(x=>x.id===group.practiceId),q=WordWorldExamPassages.questions(p)[1];header('语境词义',94);body.append(passage(),node('h3',q.question,'pg-question'));for(const [i,o] of q.options.entries())body.append(btn(o,()=>{if(typeof record.meaningCorrect==='boolean')return;record.meaningCorrect=i===q.correct;recordReading(group,record.meaningCorrect,'meaning');time();persist();header('词义解析',96);body.append(node('p',record.meaningCorrect?'理解正确':'参考答案：'+q.options[q.correct],record.meaningCorrect?'pg-good':'pg-error'),node('p',q.explanation,'pg-example'),btn('继续翻译',()=>next('translate')));},'pg-option'));}));}
 function subjective(correct){header('翻译自检',97);if(!group.translationSentence)body.append(passage());if(group.translationSentence)body.append(node('p','翻译练习', 'pg-kicker'),node('p',group.translationSentence,'pg-example'));const input=node('textarea');input.placeholder='尝试写出中文译文（可选）';input.setAttribute('aria-label','中文译文');bindDraft(input,'translation');body.append(input);body.append(btn(group.translation?'核对译文':'完成自检',()=>{time();const answer=input.value.trim();header('译文自检',97);if(answer)body.append(node('p',answer,'pg-example'));if(group.translation)body.append(node('p',group.translation,'pg-passage pg-zh'));body.append(node('p','译文仅作自检，不自动评分。','pg-hint'),btn(group.practiceId?'继续写作':'完成题组',()=>{if(group.practiceId){recordSelf(group,'translation');record.translationEntered=!!answer;next('write');}else finish(correct,!!answer);}));}),btn('跳过翻译，完成题组',()=>{time();if(group.practiceId){record.translationEntered=false;next('write');}else finish(correct,false);},'pg-quiet'));}
 function writing(correct,self){const p=WordWorldExamPassages.passages.find(x=>x.id===group.practiceId);header('表达应用',98);body.append(node('h3',p.writing,'pg-question'));const input=node('textarea');input.placeholder='尝试写出英文句子';input.setAttribute('aria-label','英文句子');bindDraft(input,'writing');body.append(input,btn('核对表达',()=>{if(!input.value.trim()){input.focus();return;}time();header('表达自检',99);body.append(node('p',input.value,'pg-example'),node('p',p.sample,'pg-passage'),node('p','核对目标搭配、词形及句意。','pg-hint'),btn('完成题组',()=>{recordSelf(group,'writing');finish(correct,self);}));}),btn('跳过写作，完成题组',()=>finish(correct,self),'pg-quiet'));}
 function finish(correct,self){const firstCorrect=record.answers.filter(x=>x===true).length,allCorrect=firstCorrect===group.cards.length&&correct!==false&&record.meaningCorrect!==false,now=Date.now(),first=!record.first;if(first)record.first={at:new Date(now).toISOString(),correct:firstCorrect,total:group.cards.length,quiz:typeof correct==='boolean'?correct:null,meaning:typeof record.meaningCorrect==='boolean'?record.meaningCorrect:null};record.last={at:new Date(now).toISOString(),correct:firstCorrect,total:group.cards.length,quiz:typeof correct==='boolean'?correct:null,meaning:typeof record.meaningCorrect==='boolean'?record.meaningCorrect:null,self};const previous=record.assessment;D.recordAssessment(record,first);if(first||record.reviewing){const old=record.memory||(!first&&previous?.at?{lastReviewed:previous.at,due:record.due,interval:Math.max(WordWorldMemoryPolicy.DAY,Date.parse(record.due)-Date.parse(previous.at)),attempts:record.rounds}:null);record.memory=WordWorldMemoryPolicy.schedule(old,allCorrect?'good':'again',{factor:1},now,true);record.due=record.memory.due;record.rounds=allCorrect?record.rounds+1:0;}record.complete=true;record.stage='done';record.index=0;finishPassage(group,record);const highlight=matchFinish(group,record);persist();finishView(highlight);}
 function finishView(highlight=sessionHighlight){sessionHighlight=highlight||null;header('题组完成',100);if(highlight){const card=node('section',null,'pg-match-result');card.dataset.kind=highlight.kind;card.append(node('small',highlight.title),node('strong',highlight.score),node('p',highlight.detail));if(highlight.rewards)card.append(btn('领取本场球员卡',()=>{close();openRewards();},'pg-match-reward'));body.append(card);}body.append(node('div','✓','pg-success'),node('h2','完成本组学习','pg-heading'),node('p',`${record.last?.correct??0}/${group.cards.length} 个目标表达首次提取正确`,'pg-result'),node('p',record.due?'下次复习：'+new Date(record.due).toLocaleDateString('zh-CN'):'','pg-hint'),btn('完成并返回',close),btn('选择其他题组',menu,'pg-quiet'));const p=D.personal(group,record);if(p){const a=p.assessment,parts=[p.weak?'个人检测 · 待巩固':'个人检测 · 本轮通过',`词块 ${a.correct}/${a.total}`,a.quiz===null?'':a.quiz?'理解正确':'理解待巩固',a.meaning===null?'':a.meaning?'义项正确':'义项待巩固'].filter(Boolean);const detail=node('p',parts.join(' · '),'pg-difficulty-result');body.insertBefore(detail,body.querySelector('.pg-result').nextSibling);}const missed=group.cards.map((c,i)=>({c,i})).filter(({i})=>record.answers[i]===false);if(missed.length){const fixed=missed.filter(({i})=>record.repairs?.[i]).length;const entry=btn('巩固本组错词 · '+missed.length+(fixed?'（已纠正 '+fixed+'）':''),()=>repairRound(missed,0),'pg-secondary');body.insertBefore(entry,body.querySelector('button.pg-button'));}if(hasRelated(group))body.insertBefore(btn('巩固相关用法',()=>{const g=group;close();relatedTraining(g);},'pg-secondary'),body.lastChild);}
 function repairRound(rows,index){if(index>=rows.length){finishView();return;}const {c,i}=rows[index];header(`错词巩固 · ${index+1}/${rows.length}`,100);body.append(node('p','即时纠正练习，不计入首次提取或延迟复习成绩','pg-kicker'),node('h2',c.meaning,'pg-cue'));const cue=contextCue(c);if(cue)body.append(cue);const f=node('form',null,'pg-form'),input=node('input');input.setAttribute('aria-label','错词英文答案');input.autocomplete='off';input.placeholder='输入目标表达';const go=node('button','核对','pg-button');go.type='submit';f.append(input,go);f.onsubmit=e=>{e.preventDefault();if(!input.value.trim())return;const ok=M.check(c,input.value);time();if(ok){record.repairs??=[];record.repairs[i]=true;}save();f.remove();body.append(node('p',ok?'已纠正':'目标表达：'+c.term,ok?'pg-good':'pg-error'),btn('下一项',()=>repairRound(rows,index+1)));};body.append(f,btn('返回结算',()=>finishView(),'pg-quiet'));}
 $('pg-recap-today').onclick=startRecap; $('pg-start').onclick=()=>{startDaily();};$('pg-close').onclick=()=>{if(!recallUI.goBack()&&!translationUI.goBack()&&!papersUI.goBack())close();};return {refresh,review,menu,start,all,openPapers,openReading,refreshHub:papersUI.refreshHub,translationSummary:translationUI.summary,recallSummary:recallUI.summary};
}
window.WordWorldPassageGroupsUI={mount};})();

/* @include app/js/study-path.js */
/* @include app/js/passage-practice-data.js */
/* @include app/js/football-path.js */
/* @include app/js/daily-adaptive.js */
/* @include app/js/vocabulary-size-data.js */
/* @include app/js/vocabulary-size-extra-data.js */
/* @include app/js/vocabulary-size-legacy.js */
/* @include app/js/vocabulary-size-estimator.js */
/* @include app/js/vocabulary-size.js */
/* @include app/js/vocabulary-size-ui.js */
/* @data data/study-word-bands.json */

/* @include app/js/checkin-share.js */
/* @include app/js/daily-reminders-ui.js */
const $=id=>document.getElementById(id),L=WordWorldLesson,A=WordWorldAdaptive,words=WWPreviewWords,skills=WWPreviewSkills,day=()=>new Date().toLocaleDateString('sv-SE'),key='{{mode:key}}';
/* @include app/js/state-migration.js */
/* @include app/js/local-writes.js */
/* @include app/js/study-session.js */
const Migration=WordWorldStateMigration;
const Study=WordWorldStudySession;
let localStore;try{localStore=window.localStorage;}catch{}
function validateExamSave(data){
 if(!WordWorldWordRecall.valid(data.dictation))throw new Error('听音拼写记录格式不兼容');
 if(!WordWorldWordRecall.valid(data.wordRecall))throw new Error('真题填词记录格式不兼容');
 if(!WordWorldBackTranslation.valid(data.backTranslation,WordWorldBackTranslationPhrases))throw new Error('回译记录格式不兼容');
 const issue=WordWorldExamLibrary.importIssue(data.paperPractice);
 if(issue)throw new Error(issue+' 真题作答格式不兼容');
}
const restored=Migration.load(localStore,words,skills,WordWorldLegacyAbilities,key,{persistLegacy:false,validateExtra:validateExamSave});
const stateWrites=WordWorldLocalWrites.createWriter({storage:localStore,key,locks:navigator.locks,singleInstance:window.Capacitor?.isNativePlatform?.()===true});
let state=restored.state,storageBlocked=restored.source==='error';
const restoredSession=Study.restore(state.activeSession);
const unsupportedSession=state.activeSession&&!restoredSession;
if(restoredSession)state.activeSession=restoredSession;
else if(unsupportedSession)delete state.activeSession;
state.vocabularySize=WordWorldVocabularySize.normalize(state.vocabularySize);
state.timings=WordWorldAdaptive.normalize(state.timings);state.evidence=WordWorldLearning.normalizeEvidence(state.evidence);state.football=WordWorldFootball.normalize(state.football);/* @mode seed */
const Exam=WordWorldExamPractice,Lex=WordWorldLexical;state.lexicalErrors=Lex.normalize(state.lexicalErrors,Exam.bank);state.senseCorpus=WordWorldSenseCorpus.normalize(state.senseCorpus);state.transfer=Exam.normalizeAttempts(state.transfer);state.contextTransfer=WordWorldContextTransfer.normalize(state.contextTransfer);const Cycle=WordWorldCycle;state.savedWords=Cycle.favorites(state.savedWords,words);const E=WordWorldExamPriority,row=w=>WWPreviewExam.get(w.word)||WordWorldExamWordSources.supplementalExam[w.word],examInfo=w=>E.info(w,row),sense=id=>Object.hasOwn(WordWorldExamSenses,id)?WordWorldExamSenses[id]:null;let sortMode='personal',activeView='today';
const daily=()=>state.daily[day()]??=( {new:0,reviews:0});const wordsById=new Map(words.map(w=>[w.word,w]));const word=id=>wordsById.get(id);const bySkill=id=>skills.find(s=>s.id===id);const due=()=>words.filter(w=>state.progress[w.word]&&Date.parse(state.progress[w.word].due)<=Date.now()).map(w=>({...w,due:state.progress[w.word].due}));const orderedWords=E.order(words,row);const fresh=()=>personalVocabulary().filter(w=>!state.progress[w.word]);const skillRows=()=>{const rows=L.selectSkills({bank:skills,records:state.skills,progress:id=>state.progress[id],priority:id=>E.score(word(id),row),now:new Date()});const due=rows.filter(s=>s.due),catalog=new Set(words.map(w=>w.word)),fresh=rows.filter(s=>!s.due&&Lex.eligible(s,state.progress,catalog));const priority=s=>s.dimension==='output'?0:s.dimension==='form'?1:s.dimension==='context'?2:s.dimension==='corpusUse'?3:s.dimension==='contrast'?4:s.dimension==='family'?5:6;const sorted=fresh.sort((a,b)=>Number(state.skills['exam-output-'+a.word]!=null)-Number(state.skills['exam-output-'+b.word]!=null)||priority(a)-priority(b)||E.score(word(a.word),row)-E.score(word(b.word),row)||a.id.localeCompare(b.id));return [...due,...MP.orderSkills(Lex.priority(sorted,state,Exam.bank),MP.abilityProfile(state.evidence,skills))];};
let lastVocabularyReport,learnerProfile,personalOrder;
function personalVocabulary(){
 const report=state.vocabularySize.history[0];
 if(!personalOrder||report!==lastVocabularyReport){
  lastVocabularyReport=report;
  learnerProfile=report&&WordWorldStudyVocabulary.profile(report,WordWorldVocabularySize.review(report));
  const ranked=WordWorldStudyVocabulary.order(orderedWords,WordWorldStudyWordBands,learnerProfile);
  personalOrder=WordWorldStudyVocabulary.balance(ranked,learnerProfile);
 }
 return personalOrder;
}
async function saveWordRecall(before,next,listening){
 if(storageBlocked)throw Error('Storage unavailable');
 const owner=state,field=listening?'dictation':'wordRecall';
 await stateWrites.write(()=>{
  if(owner!==state||owner[field]!==before)throw Object.assign(Error('State changed'),{code:'STALE'});
  return JSON.stringify({...owner,[field]:next});
 },{exclusive:true,apply:()=>{owner[field]=next;}});
}
function save(){
 if(storageBlocked)return false;
 const owner=state;
 return stateWrites.write(()=>state===owner?JSON.stringify(owner):undefined).then(()=>true,error=>{
  $('status').textContent=error.code==='STALE'?'记录已在另一个页面更新。请刷新后继续，或先导出当前备份。':'学习记录无法保存，请检查设备空间或导出备份。';
  return false;
 });
}
// Commit the new draft and its step together. Leave the previous record intact
// on a quota error or if another page has changed this save.
async function saveTranslation(id,value){
 if(storageBlocked)return false;
 const owner=state;
 let next;
 try{
  await stateWrites.write(()=>{
   if(owner!==state)throw Error('Study data changed');
   next={...owner.backTranslation};
   if(value)next[id]=value;
   else delete next[id];
   return JSON.stringify({...owner,backTranslation:next});
  },{apply:()=>{owner.backTranslation=next;}});
  return true;
 }catch{return false;}
}
function track(kind,seconds){state.timings=A.record(state.timings,kind,day(),seconds)}
/* @include app/js/memory-policy.js */
const MP=WordWorldMemoryPolicy;
/* @include app/js/recall-model.js */
const Recall=WordWorldRecallModel;
function schedule(prev,rating,kind="word"){return Recall.schedule(prev,rating);}
/* @include app/js/roadmap.js */
/* @include app/js/study-calendar.js */
const DA=WordWorldDailyAdaptive,RM=WordWorldRoadmap;
function rawPlanning(only=false){const c=A.costs(state.timings),today=state.timings.filter(e=>e.day===day()),observed=kind=>today.filter(e=>e.kind===kind),wordSpend=(kind,count)=>{const rows=observed(kind);return rows.reduce((sum,e)=>sum+e.seconds,0)+Math.max(0,count-rows.length)*c[kind];},wordSpent=wordSpend('newWord',daily().new)+wordSpend('wordReview',Math.max(0,daily().reviews-daily().new))+today.filter(e=>e.kind==='repair').reduce((s,e)=>s+e.seconds,0),spent=wordSpent+today.filter(e=>['abilityReview','newAbility','diagnostic'].includes(e.kind)).reduce((s,e)=>s+e.seconds,0);return {due:due(),fresh:only?[]:fresh(),skills:skillRows().map(s=>only?{...s,eligible:false}:s),goal:state.goal,learned:daily().new,remaining:Math.max(0,state.budget*60-spent),spent,wordSpent,costs:c};}
let roadmapOrigin='profile',roadmapSelected=0;
function roadmapInput(p,groups,records,d,now=Date.now(),spent=0){
 const c=p.costs,items=[],push=(r,cost)=>{if(r?.due&&Number.isFinite(Date.parse(r.due)))items.push({due:r.due,cost,interval:r.interval});};
 for(const w of words)push(state.progress[w.word],c.wordReview);for(const s of skills){const row=state.skills[s.id];push(row?.memory||row,c.abilityReview);}
 for(const g of groups){const r=records[g.id];if(!r?.due)continue;const cost=DA.estimate(g,{...r,complete:true,due:new Date(now-1).toISOString()},c,state.passageTiming||[],now);push({...r,interval:r.memory?.interval||[1,3,7,14,30][Math.min(4,Math.max(0,(r.rounds||1)-1))]*86400000},cost);}
 const context=state.contextUnits||{},pending=groups.filter(g=>!records[g.id]?.first),keys=new Set(),linked=new Set();for(const g of pending)for(const card of g.cards)if(!context[WordWorldStudyPath.key(card)]){keys.add(WordWorldStudyPath.key(card));const w=word(card.base||card.term);if(w&&WordWorldStudyPath.key(card)===WordWorldStudyPath.key({term:w.word,meaning:w.meaning}))linked.add(w.word.toLowerCase());}
 const remaining=keys.size+p.fresh.filter(w=>!linked.has(w.word.toLowerCase())).length+skills.filter(s=>!state.skills[s.id]).length;
 const cohortSizes=pending.map(g=>DA.units(g,context,WordWorldStudyPath.key)).filter(n=>n>0);
 const costs=pending.map(g=>({new:DA.estimate(g,null,c,state.passageTiming||[],now)/g.cards.length,review:DA.estimate(g,{complete:true,due:new Date(now-1).toISOString()},c,state.passageTiming||[],now)/g.cards.length}));
 const avg=(k,f)=>costs.length?costs.reduce((n,x)=>n+x[k],0)/costs.length:f;
 return {today:day(),items,remaining,target:d.target,newLimit:d.originalNewLimit??d.newLimit,newCost:Math.max(c.newWord,c.newAbility||c.abilityReview,avg('new',55)),reviewCost:Math.max(c.wordReview,c.abilityReview,avg('review',30)),rate:d.history?.objective?.n>=5?d.history.objective.rate:null,config:state.roadmap,spent,pace:RM.weekly(state.roadmapLedger,day()).factor,minCohort:cohortSizes.length?Math.min(...cohortSizes):1};
}
function protectFuture(p,groups,records,d,now){if(d.roadmap)return;d.originalNewLimit=d.newLimit;const used=DA.capacity(d,state.budget,state.goal,p.spent,daily().new,state.timings.filter(e=>e.day===day()&&e.kind==='newAbility').length).used,input=roadmapInput(p,groups,records,d,now,p.spent);input.todayLimit=Math.max(0,d.newLimit-used);const result=RM.scenario(input);d.newLimit=Math.min(d.newLimit,used+result.safe);d.roadmap={phase:result.phase,safe:result.safe,exam:result.prefs.exam,reserve:result.prefs.reserve,shortfall:result.shortfall};}
function roadmapData(){const a=dayInputs(),input=roadmapInput(a.p,a.groups,a.records,a.d,a.now,a.p.spent);input.todayLimit=a.c.newRemaining;return RM.scenario(input);}
function renderMemory(){const a=dayInputs(),rows=MP.abilityProfile(state.evidence,skills),box=$('memory-directions');box.replaceChildren();for(const row of rows){const line=document.createElement('div'),title=document.createElement('span'),value=document.createElement('b'),bar=document.createElement('i');line.className='memory-direction';title.textContent=row.label;value.textContent=row.n>=3?Math.round(100*row.correct/row.n)+'% · '+row.n+' 次':'证据不足 · '+row.n+' 次';bar.style.setProperty('--rate',row.n>=3?100*row.correct/row.n+'%':'0%');bar.classList.toggle('unknown',row.n<3);line.append(title,value,bar);box.append(line);}const n=skillAllocation(a);$('memory-summary').textContent=n?'今日可安排 '+n+' 项专项新训练；到期复习优先。':'专项训练与语篇共享每日容量；证据不足时保持探索，不将自评当作客观得分。';const w=Recall.summary(Object.values(state.progress)),k=Recall.summary(Object.values(state.skills));const held=WordWorldContextTransfer.profile(state.contextTransfer),nHeld=held.reduce((n,x)=>n+x.total,0),okHeld=held.reduce((n,x)=>n+x.correct,0);$('transfer-summary').textContent=nHeld?'陌生语篇首次检测 '+okHeld+'/'+nHeld+' 正确；新语境复测单独统计。':'陌生语篇检测：相关专项成功满24小时后，按剩余容量安排。';$('recall-summary').textContent='记忆模型：词汇 '+w.modeled+'/'+w.total+' 项（'+w.belowTarget+' 项低于目标保持率）；专项 '+k.modeled+'/'+k.total+' 项（'+k.belowTarget+' 项低于目标保持率）。默认目标 90%；估计值尚未经过个人校准。';}
function renderRoadmap(){renderMemory();const s=roadmapData(),week=RM.weekly(state.roadmapLedger,day()),$r=id=>$(id),set=(id,v)=>{$r(id).textContent=v;},min=v=>Math.ceil(v/60);set('roadmap-days',s.until===null?'12':s.until);set('roadmap-days-label',s.until===null?'周滚动计划':'天距考试');set('roadmap-phase',s.phase==='consolidate'?'集中巩固 · 优先到期复习与迁移检测':'积累与应用 · 以复习容量约束新知识');set('roadmap-week-new',s.weekNew);set('roadmap-week-review',min(s.weekReview));set('roadmap-safe',s.safe);set('roadmap-horizon',s.until===null?'12 周情景':'考试前');set('roadmap-coverage-text',s.remaining?'预计可首次覆盖剩余 '+s.covered+' / '+s.remaining+' 项知识单位':'当前内容已首次覆盖，继续巩固');$('roadmap-coverage').style.width=(s.remaining?100*s.covered/s.remaining:100)+'%';set('roadmap-build',s.phase==='consolidate'?'已进入巩固期':s.prefs.exam?'至 '+RM.add(day(),s.lastNew-1):'未来12周滚动');set('roadmap-consolidate',s.prefs.exam?'考前 '+Math.min(s.prefs.reserve,s.until)+' 天':'随到期复习动态安排');set('roadmap-advice',s.shortfall?(s.prefs.exam?'按当前节奏预计仍有 '+s.shortfall+' 项未首次覆盖。建议优先覆盖高价值知识，不强行增加每日任务。':'当前节奏下12周预计还剩 '+s.shortfall+' 项。'):(s.completionDay&&s.remaining?'预计 '+s.completionDay+' 前完成首次覆盖。此后继续间隔复习。':'保持间隔复习，随新证据更新计划。'));if(s.hasDebt)$('roadmap-advice').textContent+=' 部分日期预计复习超出容量，系统将减少新知识。';
 set('roadmap-required',s.prefs.exam?(s.lastNew?'剩余内容要求日均 '+s.required+' 项 · 预计日上限 '+s.futureLimit+' 项':'已进入巩固期，不再安排新知识'):'滚动计划 · 依据近期可持续学习容量');
 set('roadmap-week-actual',week.days?week.actual+' / '+week.planned:'—');set('roadmap-week-status',week.days?week.days+' 个有计划记录的日期 · 实际学习 '+min(week.seconds)+' 分钟':'尚无可比较的历史计划，先积累实际学习记录');set('roadmap-week-adjust',week.factor<1?'近期引入量低于计划，未来情景按原上限的 '+Math.round(week.factor*100)+'% 估算；不强制补做。':week.days?'维持现有预测节奏；缺少记录的日期不计入完成率。':'至少积累3个有新知识目标的日期及12项计划量后，再根据完成表现调整预测。');
 const history=$('roadmap-history');history.replaceChildren();const top=Math.max(1,...week.rows.map(r=>Math.max(r.planned||0,r.actual||0)));for(const row of week.rows){const b=document.createElement('button'),stack=document.createElement('span');b.type='button';b.className='roadmap-history-day';stack.className='roadmap-history-track';if(row.planned!==null){for(const value of [row.planned,row.actual]){const line=document.createElement('i');line.style.height=100*value/top+'%';stack.append(line);}}else stack.classList.add('unknown');const description=row.day.slice(5)+' · '+(row.planned===null?'没有记录':'原计划 '+row.planned+' 项 · 实际完成 '+row.actual+' 项 · '+min(row.seconds)+' 分钟');b.setAttribute('aria-label',description);b.setAttribute('aria-pressed','false');b.append(stack,document.createTextNode(row.day.slice(-2)));b.onclick=()=>{for(const x of history.children)x.setAttribute('aria-pressed',String(x===b));set('roadmap-history-detail',description);};history.append(b);}history.lastElementChild?.click();

 const chart=$('roadmap-chart'),scale=Math.max(1,...s.window.map(x=>Math.max(x.budget,x.review+x.newSeconds)));chart.replaceChildren();roadmapSelected=Math.min(roadmapSelected,Math.max(0,s.window.length-1));function select(i){roadmapSelected=i;const x=s.window[i];if(!x)return;for(const [j,b] of Array.from(chart.children).entries())b.setAttribute('aria-pressed',String(j===i));set('roadmap-day-detail',x.day.slice(5)+' · 已排定 '+min(x.known)+' 分钟 · 预计新增复习 '+min(x.projected)+' 分钟'+(x.carry?' · 积压 '+min(x.carry)+' 分钟':'')+' · 新知识 '+x.new+' 项'+(x.overflow?' · 预计超出 '+min(x.overflow)+' 分钟':''));}
 s.window.forEach((x,i)=>{const b=document.createElement('button'),stack=document.createElement('span');b.type='button';b.className='roadmap-bar';b.setAttribute('aria-label',x.day+'，预计复习 '+min(x.review)+' 分钟，新知识 '+x.new+' 项');stack.className='roadmap-stack';stack.style.setProperty('--cap',100*x.budget/scale+'%');for(const v of [x.known,x.projected+x.carry,x.newSeconds]){const bar=document.createElement('i');bar.style.height=100*v/scale+'%';stack.append(bar);}b.append(stack,document.createTextNode(x.day.slice(-2)));b.onclick=()=>select(i);chart.append(b);});select(roadmapSelected);
}
function editRoadmap(open){const f=$('roadmap-form'),prefs=RM.settings(state.roadmap,day());f.hidden=!open;$('roadmap-edit').hidden=open;if(open){$('roadmap-exam').min=day();$('roadmap-exam').max=RM.add(day(),366);$('roadmap-exam').value=prefs.exam;$('roadmap-reserve').value=String(prefs.reserve);$('roadmap-form-error').textContent='';$('roadmap-exam').focus();}}
function dayInputs(){
 const p=rawPlanning(),groups=[...WordWorldPassageGroups.groups,...(state.passageGroups?.custom||[])];
 const records=state.passageGroups?.records||{},samples=state.passageTiming||[],now=Date.now(),today=day();
 const baseItems=[
  ...p.due.map(w=>({id:'word:'+w.word,due:w.due,cost:p.costs.wordReview})),
  ...p.skills.filter(s=>s.due).map(s=>({id:'skill:'+s.id,due:s.due,cost:p.costs.abilityReview}))
 ];
 const baseDebt=baseItems.reduce((n,x)=>n+x.cost,0);
 const groupDebt=groups.filter(g=>records[g.id]?.complete&&Date.parse(records[g.id].due)<=now)
  .reduce((n,g)=>n+DA.estimate(g,records[g.id],p.costs,samples,now),0);
 const d=DA.ensure(state,today,state.budget,state.goal,baseDebt+groupDebt);
 protectFuture(p,groups,records,d,now);
 const c=DA.capacity(d,state.budget,state.goal,p.spent,daily().new,state.timings.filter(e=>e.day===today&&e.kind==='newAbility').length);
 d.spent=p.spent;
 const active=state.activeSession?.lesson;
 const unfinished=active&&active.index<active.tasks.length;
 const assigned=Object.values(d.assigned).some(row=>row?.done===false);
 const met=(!p.fresh.length||!c.newRemaining)&&!baseItems.length&&!unfinished&&!assigned;
 d.completed=met&&(c.completed>0||daily().reviews>0||state.timings.some(e=>e.day===today&&e.kind==='abilityReview'));
 state.roadmapLedger??={};
 RM.recordDay(state.roadmapLedger,today,c.newLimit,c.completed,p.spent);
 return {p,groups,records,samples,now,baseItems,baseDebt,groupDebt,d,c,met};
}
function skillAllocation(a){const profiles=MP.abilityProfile(state.evidence,skills),eligible=a.p.skills.filter(s=>s.eligible&&!s.due),done=state.timings.filter(e=>e.day===day()&&e.kind==='newAbility').length;return a.baseDebt||a.groupDebt||a.groups.some(g=>a.records[g.id]&&!a.records[g.id].complete)?0:MP.allocation({profiles,eligible,quota:a.c.newRemaining,remaining:a.c.remaining,cost:a.p.costs.newAbility||a.p.costs.abilityReview,done});}
function contextPlan(a=dayInputs()){return WordWorldContextTransfer.planned({records:state.skills,attempts:state.contextTransfer,now:a.now,today:day(),remaining:a.c.remaining,target:a.c.target,estimate:a.p.costs.diagnostic,debt:a.baseDebt+a.groupDebt,unfinished:a.groups.some(g=>a.records[g.id]&&!a.records[g.id].complete)});}
function wordPlan(only=false,manual=false){
 const {p,c,met,baseItems}=dayInputs();
 const limit=Math.min(c.newRemaining,p.fresh.length);
 const goal=daily().new+limit;
 const plan=L.plan({...p,skills:[],fresh:only?[]:p.fresh,remaining:c.remaining,goal,newUnitLimit:limit,strictBudget:!manual});
 return {...plan,goal,target:c.target,spent:p.spent,remaining:c.remaining,fresh:p.fresh,due:p.due,costs:p.costs,
  met,practiceDue:baseItems.length-p.due.length};
}
function adaptiveRoute(afterSummary=false){
 const active=Study.restore(state.activeSession);
 if(storageBlocked)return {kind:'unavailable'};
 if(active&&!afterSummary)return {kind:'resume',active,review:active.lesson.tasks[active.lesson.index]?.review===true};
 const a=dayInputs(),{p,c,now}=a;
 const passageCount=a.groups.filter(g=>a.records[g.id]&&(!a.records[g.id].complete||Study.isDue(a.records[g.id],now))).length;
 const dueCount=p.due.length,practiceDue=a.baseItems.length-dueCount;
 // Keep scheduled skills in the same workload budget, but start them from Practice.
 const plan=L.plan({...p,remaining:c.remaining,goal:daily().new+c.newRemaining,newUnitLimit:c.newRemaining,
  fresh:a.baseItems.length?[]:p.fresh,skills:[],size:6,strictBudget:true,reviewOrder:Study.reviewOrder});
 if(plan.tasks.length)return {kind:'base',tasks:plan.tasks,review:plan.reviewCount>0,seconds:plan.seconds,dueCount};
 if(!dueCount&&practiceDue&&c.remaining>=p.costs.abilityReview)return {kind:'practice',practiceDue};
 return a.baseItems.length||(!daily().new&&p.fresh.length&&c.remaining<p.costs.newWord)
  ? {kind:'budget',dueCount:a.baseItems.length} : {kind:'done',passageCount};
}

function skillRoute(){
 const active=Study.restore(state.activeSession);
 if(storageBlocked)return {kind:'unavailable'};
 if(active)return {kind:'resume',active};
 const {p,c}=dayInputs(),dueCount=p.skills.filter(s=>s.due).length;
 const candidates=p.skills.map(s=>({...s,eligible:!p.due.length&&!dueCount&&s.eligible,priority:word(s.word)?.priority}));
 const plan=L.plan({...p,due:[],fresh:[],skills:candidates,remaining:c.remaining,newUnitLimit:c.newRemaining,
  size:6,strictBudget:true,reviewOrder:Study.reviewOrder});
 return {kind:plan.tasks.length?'base':'done',tasks:plan.tasks,seconds:plan.seconds,dueCount};
}
function planning(only=false){const a=dayInputs(),p=a.p,c=a.c,d=a.d,allowNew=!only&&a.groupDebt===0&&c.newRemaining>0&&!Object.values(a.records).some(r=>!r.complete);const focus=allowNew?skillAllocation(a):0;let left=focus||c.newRemaining;return {...p,goal:daily().new+c.newRemaining,newUnitLimit:c.newRemaining,remaining:c.remaining,strictBudget:true,fresh:allowNew&&!focus?p.fresh:[],skills:p.skills.map(s=>s.due?s:{...s,eligible:!!(allowNew&&s.eligible&&left-->0)}),size:Math.max(1,Math.min(12,Math.floor(c.remaining/Math.max(5,p.costs.wordReview))))};}
function plan(only=false,manual=false){const p=planning(only);if(manual)p.strictBudget=false;return {...L.plan(p),goal:p.goal};}
function lessonTasks(only=false,manual=false,continuingKind){
 return continuingKind==='skill'?[]:wordPlan(only,manual).tasks;
}
function studyQuestion(id, variant){
 const skill=bySkill(id);
 if(!skill?.variants?.length)return null;
 const n=variant??((state.skills[id]?.attempts||0)%skill.variants.length);
 const question=skill.variants[n];
 return question?{...question,explanation:skill.explanation}:null;
}
function taskAvailable(task,phase){
 if(!task||task.contentRevision!==1||!word(task.word))return false;
 if(task.kind==='skill'&&!studyQuestion(task.skillId,task.variant))return false;
 if(task.repair||phase==='graded'||phase==='skillFeedback')return true;
 const previous=task.kind==='word'?state.progress[task.word]:state.skills[task.skillId];
 return task.review?!!previous&&(previous.memory?.due||previous.due)===task.due:!previous;
}
function applyLearning(target,task,event,now){
 const at=now.toISOString(),today=now.toLocaleDateString('sv-SE'),policy=WordWorldLearning;
 const wordTask=task.kind==='word', id=wordTask?task.word:task.skillId;
 const records=wordTask?target.progress:target.skills;
 const previous=records[id],fresh=!previous;
 const gapMs=policy.gap(previous,now),delayed=gapMs!==undefined;
 if(event.kind==='repair'){
  target.timings=A.record(target.timings,'repair',today,event.seconds);
  return event;
 }
 if(wordTask){
  const d=target.daily[today]??={new:0,reviews:0};
  if(fresh){d.newWords=[...Migration.newWordsOn(target,today),id];d.new++;}
  records[id]=Recall.schedule(previous,event.response,now.getTime());
  if(event.cue)records[id].lastCue=event.cue;
  d.reviews++;
  policy.appendEvidence(target.evidence,{kind:'word',id,day:today,at,result:event.response,delayed,gapMs,assisted:event.assisted});
 }else{
  const skill=bySkill(id),q=studyQuestion(id,task.variant),correct=Exam.check(q,event.response);
  if(skill.dimension)Lex.log(target,skill,q,event.response,correct,'practice',now,previous?now-Date.parse(previous.lastReviewed):0);
  records[id]=Recall.schedule(previous,correct?'good':'again',now.getTime());
  policy.appendEvidence(target.evidence,policy.abilityEvent(skill,previous?{...previous,memory:previous}:null,{lastCorrect:correct},now,today));
  event={...event,correct};
 }
 const type=wordTask?'word':'skill', kind=wordTask?(fresh?'newWord':'wordReview'):(fresh?'newAbility':'abilityReview');
 target.timings=A.record(target.timings,kind,today,event.seconds);
 const F=WordWorldFootball,quality=!fresh?F.reviewQuality(target.evidence,type,id,today):null;
 F.record(target.football,today,{kind:type,id:type+':'+id,fresh,verified:true,quality});
 return {...event,delayed:delayed&&!event.assisted};
}
function exampleOrder(id,used=new Set()){
 const library=WordWorldExamLibrary;
 const references=library.references(id);
 const choices=references.map(([year,part],i)=>{
  const cue=library.context(id,i);
  return {document:year+':'+part,text:cue.before+cue.target+cue.after,around:!!library.surroundings(id,i),
   annotated:!!WordWorldReading.usage(id,references[i],cue)};
 });
 if(!choices.length)return [];
 const order=WordWorldStudyVocabulary.contextOrder(choices,WordWorldStudyWordBands,learnerProfile,used);
 const rotated=WordWorldStudyVocabulary.nextExamples(order,references,state.progress[id]);
 used.add(choices[rotated[0]].document);
 return rotated;
}
function plannedLesson(route){
 if(route.kind!=='base')return null;
 const used=new Set();
 const tasks=route.tasks.map(t=>{
  const task={...t,contentRevision:1};
  if(t.kind==='skill'){
   task.variant=(state.skills[t.skillId]?.attempts||0)%bySkill(t.skillId).variants.length;
  }else{
   const order=exampleOrder(t.word,used);
   if(order.length)task.exampleOrder=order;
  }
  return task;
 });
 return L.create(tasks);
}
function nextLesson(){
 const active=state.activeSession;
 if(!active||L.current(active.lesson)||active.results.skipped||active.lesson.tasks.some(t=>t.kind==='skill'))return null;
 return plannedLesson(adaptiveRoute(true));
}
async function updateActiveLesson(before,next,event){
 let draft;
 await stateWrites.write(()=>{
  const active=state.activeSession;
  if(!active||active.lesson!==before)throw new Error('本组已在其他入口更新。');
  const task=L.current(before);
  draft={...state};
  if(event&&event.kind!=='skip'){
   if(!taskAvailable(task,before.phase)||active.applied.includes(task.id))throw new Error('本题已提交或记录已更新。');
   draft.progress=Object.assign(Object.create(null),state.progress);
   draft.skills=Object.assign(Object.create(null),state.skills);
   const now=new Date(),today=now.toLocaleDateString('sv-SE');
   draft.daily={...state.daily,[today]:{...(state.daily[today]||{new:0,reviews:0})}};
   draft.evidence=state.evidence.slice();
   draft.football=JSON.parse(JSON.stringify(state.football));
   draft.lexicalErrors=JSON.parse(JSON.stringify(state.lexicalErrors));
   if(event.kind!=='repair')WordWorldFootball.start(draft.football,today,matchPlan());
   event=applyLearning(draft,task,event,now);
  }
  // Replace the completed session in one locked write so a failed start keeps its summary.
  if(next&&!L.current(before))draft.activeSession=Study.start(next,crypto.randomUUID(),Date.now());
  else draft.activeSession=next?Study.advance(active,before,next,event):null;
  if(next&&!draft.activeSession)throw new Error('本题已保存。');
  return JSON.stringify(draft);
 },{exclusive:true,apply:()=>{state=draft;}});
 return state.activeSession;
}
let startingToday=false;
async function startToday(practice=false){
 if(startingToday||ui.isOpen())return;
 const route=practice===true?skillRoute():adaptiveRoute();
 if(route.kind==='practice'){openTools();return;}
 if(route.kind==='done'||route.kind==='budget'){navigate('library');return;}
 if(route.kind==='unavailable'){navigate('profile');$('my-settings').click();return;}
 if(route.active){ui.resume(route.active);return;}
 startingToday=true;
 try{
  let next;
  await stateWrites.write(()=>{
   const activeSession=Study.start(plannedLesson(route),crypto.randomUUID(),Date.now());
   next={...state,activeSession};
   return JSON.stringify(next);
  },{exclusive:true,apply:()=>{state=next;}});
  ui.resume(state.activeSession);
 }catch(error){$('status').textContent=error.code==='STALE'?'另一页面已更新学习记录，请刷新后继续。':'无法创建学习组。'+(error.code==='NO_LOCK'?error.message:'请检查设备空间后重试。');}
 finally{startingToday=false;}
}
function nextContext(){
 const a=dayInputs();
 return !a.baseDebt&&!a.groupDebt?contextPlan(a)[0]:null;
}
async function commitContext(question,response,seconds,fromSummary){
 let draft,result;
 try{
  await stateWrites.write(()=>{
   if(fromSummary?nextContext()?.id!==question.id:!contextPlan().some(q=>q.id===question.id))return;
   const key=question.skill;
   draft={...state,skills:Object.assign(Object.create(null),state.skills,{[key]:{...state.skills[key]}})};
   result=WordWorldContextTransfer.submit(draft,question.id,response);
   if(!result)return;
   draft.timings=A.record(state.timings,'diagnostic',new Date(result.at).toLocaleDateString('sv-SE'),seconds);
   return JSON.stringify(draft);
  },{exclusive:true,apply:()=>{state=draft;}});
 }catch(error){
  try{
   const raw=stateWrites.read();
   if(error.code==='QUOTA_UNCHANGED'&&stateWrites.isCurrent(raw))return {kind:'retry'};
   const saved=Migration.readCurrent(raw,validateExamSave);
   if(WordWorldContextTransfer.normalize(saved.contextTransfer).some(row=>row.id===question.id))return {kind:'existing'};
  }catch{/* No reliable snapshot. */}
  return {kind:'refresh'};
 }
 return result?{kind:'saved',result}:{kind:'unavailable'};
}
function nextGroupReview(tasks){
 const now=Date.now();
 const next=tasks.filter(task=>!task.repair).map(task=>Date.parse(
  task.kind==='word'?state.progress[task.word]?.due:state.skills[task.skillId]?.due
 )).filter(at=>at>now).sort((a,b)=>a-b)[0];
 return next?new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(next):'';
}
let syncDailyTools=()=>{},offerCheckin=()=>{};
function renderDailyAdaptive(route){
 const p=wordPlan(),prefs=RM.settings(state.roadmap,day());
 const learned=daily().new;
 const ratio=document.createElement('b');
 ratio.textContent=p.goal?learned+' / '+p.goal:(p.met?'已完成':'先巩固');
 $('pg-home-complete').replaceChildren(p.goal?'新词 ':'今日 ',ratio);
 $('daily-ring').hidden=route?.kind==='unavailable';
 $('reading-caption').textContent=learned?'重读原句':'精选原句';
 $('today').style.setProperty('--daily-progress',(p.goal?Math.min(1,learned/p.goal)*100:p.met?100:0)+'%');
 $('adaptive-today').textContent=p.due.length?p.due.length+' 个词待复习':'';
 $('adaptive-today').hidden=!p.due.length||!!route?.dueCount;
 $('roadmap-home-note').textContent=prefs.exam?'距考试 '+Math.max(0,RM.offset(day(),prefs.exam))+' 天':'今日计划 · '+Math.ceil(p.target/60)+' 分钟';
 $('adaptive-today').title='今日词汇建议 '+Math.ceil(p.target/60)+' 分钟，已用 '+Math.round(p.spent/60)+' 分钟。';
 $('adaptive-reason').textContent=route?.review?'先复习已经到期的内容。':
  route?.kind==='resume'?'已保留本组进度。':lastVocabularyReport?'新词按词汇测评和真题重要性排列。':'新词按真题重要性排列。';
 syncDailyTools(p);
 save();
}
function resetAdaptiveDay(){const a=dayInputs(),prev=a.d,next=DA.create(state,day(),state.budget,state.goal,a.baseDebt+a.groupDebt);state.adaptiveDays[day()]={...next,assigned:prev.assigned,linked:prev.linked,spent:prev.spent};}
function assignPassage(g,previous){const a=dayInputs();DA.assign(a.d,g,previous,state.contextUnits||{},WordWorldStudyPath.key);save();}
function finishPassage(g,r){const a=dayInputs();DA.finish(a.d,g,r);if((!r.first||r.first.at===r.last?.at||r.reviewing)&&r.activeSeconds>=30){state.passageTiming??=[];state.passageTiming.push({mode:r.reviewing?'review':'new',units:g.cards.length,seconds:Math.min(3600,r.activeSeconds)});state.passageTiming=state.passageTiming.slice(-80);}save();}
function matchPlan(){
 const p=wordPlan();
 return {...p,freshCount:p.fresh.length,eligibleSkill:false,due:p.due.map(w=>({id:'word:'+w.word,due:w.due,cost:p.costs.wordReview}))};
}
function render(){
 footballUI.refresh();
 $('learned-count').textContent=Object.keys(state.progress).length;
 $('review-count').textContent=Math.max(0,daily().reviews-daily().new);
 examUI.refresh();
 pgUI.refresh();
 lexUI.refresh();
 if(!$('pg-extra').hidden)refreshTools();
 renderSentenceEvidence();
 $('goal').value=state.goal;
 $('budget').value=state.budget;
 renderWords();
 if(activeView==='profile'){
  renderPersonal();
  if(!$('my-learning-workspace').hidden)analysisUI.render();
 }
}
const LIBRARY_PAGE_SIZE=12;let libraryScope=null,libraryPage=1;
 const libraryLabels={all:'全部词汇',unlearned:'未学词',due:'到期待复习',weak:'薄弱词',learned:'已学词',core:'核心词汇',polysemy:'熟词僻义',usage:'重点用法',saved:'我的收藏'};
 function libraryGroup(id,w){const p=state.progress[w.word];if(id?.startsWith('topic:'))return Cycle.topics(words).some(g=>'topic:'+g.id===id&&g.words.includes(w.word));switch(id){case 'saved':return state.savedWords.includes(w.word);case 'unlearned':return !p;case 'learned':return !!p;case 'due':return !!p&&Date.parse(p.due)<=Date.now();case 'weak':return p?.lastRating==='again';case 'core':return w.priority?.level==='P0';case 'polysemy':return sense(w.word)?.kind==='polysemy';case 'usage':return !!sense(w.word);default:return true;}}
 function renderSentenceEvidence(){
  const host=$('sentence-evidence-body'),M=WordWorldSentenceSkills;
  const make=(tag,text,cls)=>{
   const el=document.createElement(tag);
   el.textContent=text;
   if(cls)el.className=cls;
   return el;
  };
  const retention=M.retention(state.evidence).filter(m=>m.word.total||m.ability.total);
  host.replaceChildren();
  if(retention.length){
   const table=document.createElement('table');
   table.setAttribute('aria-label','不同复习间隔的回忆表现');
   function row(tag,values){
    const tr=document.createElement('tr');
    tr.append(...values.map(value=>make(tag,value)));
    table.append(tr);
   }
   row('th',['复习间隔','单词自评','专项作答']);
   const score=s=>s.total?s.correct+' / '+s.total:'—';
   for(const m of retention)row('td',[m.id,score(m.word),score(m.ability)]);
   host.append(table,make('p','表中为想起或答对的数量与总数。每个词或练习在同一间隔内只计首次有效作答，各行的学习内容可能不同。'));
  }else host.append(make('p','隔一段时间再复习，就能在这里看到不同间隔下的回忆表现。'));
  host.append(make('h4','近期作答耗时'));
  const names={newWord:'首次学词',wordReview:'基础词复习',newAbility:'首次专项',abilityReview:'专项复习',diagnostic:'检测及语篇'};
  const timings=M.timings(state.timings,day()).filter(m=>m.n);
  for(const m of timings){
   const row=make('div','','sentence-time');
   row.append(make('strong',names[m.kind]),make('span',m.median+' 秒 · '+m.n+' 次'));
   host.append(row);
  }
  host.append(make('p',timings.length?'每类取最近最多 40 次有效作答的中位数，只统计 2 至 180 秒的作答。':'暂无有效耗时记录。完成学词、复习或专项练习后可查看。'));
 }
function renderPersonal(){const count=words.filter(w=>state.progress[w.word]).length;$('my-learned').textContent=count;$('my-total').textContent='/ '+words.length+' 词';
 const percent=words.length?100*count/words.length:0;
 $('my-progress-bar').style.strokeDashoffset=100-percent;
 $('my-progress-value').textContent=percent>0&&percent<1?'<1%':Math.floor(percent)+'%';
 $('my-today-new').textContent=daily().new;$('my-due').textContent=due().length+skillRows().filter(s=>s.due).length;$('my-days').textContent=Object.values(state.daily).filter(d=>d.new>0||d.reviews>0).length;renderWeek();}
 function renderWeek(){const m=Cycle.activity(state.daily),max=Math.max(1,...m.days.map(d=>d.total));$('my-week-summary').textContent=m.active+' 天 · '+m.fresh+' 新词 / '+m.review+' 复习';const chart=$('my-week-chart');chart.replaceChildren();for(const day of m.days){const col=document.createElement('button');col.type='button';col.dataset.day=day.id;col.className='ww-week-col';col.setAttribute('aria-label',day.id+' 新词 '+day.fresh+' 复习 '+day.review+'，查看趋势');const plot=document.createElement('div');plot.className='ww-week-plot';for(const [kind,n] of [['review',day.review],['fresh',day.fresh]]){const bar=document.createElement('i');bar.dataset.kind=kind;bar.style.height=(n/max*100)+'%';plot.append(bar);}const label=document.createElement('small');label.textContent=day.label;col.append(plot,label);chart.append(col);}}
function renderContextSearch(){const host=$("path-context-results"),q=$("search").value.trim().toLowerCase();host.replaceChildren();host.hidden=!q;if(!q)return;const rows=new Map();for(const g of pgUI.all().filter(item=>item.custom))for(const c of g.cards){if(![c.term,c.meaning,c.base].some(x=>String(x||"").toLowerCase().includes(q)))continue;const id=Path.key(c);if(!rows.has(id))rows.set(id,{c,groups:[]});rows.get(id).groups.push(g);}if(!rows.size){host.hidden=true;return;}const heading=document.createElement("h3");heading.textContent="语篇词块";host.append(heading);for(const {c,groups} of [...rows.values()].slice(0,24)){const button=document.createElement("button");button.className="path-link";const label=document.createElement("span"),strong=document.createElement("strong"),small=document.createElement("small");strong.textContent=c.term;small.textContent=c.meaning+" · "+groups.length+" 组语篇";label.append(strong,small);button.append(label,document.createTextNode(" ›"));button.onclick=()=>enterPassage(groups[0]);host.append(button);}}
async function storeFavorites(savedWords,savedLookups){
 if(storageBlocked)throw new Error('STORAGE');
 await stateWrites.write(()=>JSON.stringify({...state,savedWords,savedLookups}),{
  apply:()=>{state.savedWords=savedWords;state.savedLookups=savedLookups;}
 });
}
const lookupUI=WordWorldLookupUI.mount({read:()=>state,storeFavorites,word,refresh:renderWords});
$('lookup-manual').onclick=()=>lookupUI.open($('search').value);
function renderWords(){if(activeView==='library')renderContextSearch();if(activeView!=='library')return;const q=$('search').value.trim().toLowerCase(),list=$('words');list.replaceChildren();$('library-clear').hidden=!q;const show=!!q||!!libraryScope;const excerpts=q||libraryScope==='saved'?lookupUI.extras(q):[];lookupUI.showSaved($('lookup-saved-results'),excerpts);$('lookup-manual').hidden=!WordWorldLookup.term(q);$('library-home').hidden=show;$('library-results').hidden=!show;if(!show){for(const id of Object.keys(libraryLabels))$('library-'+id+'-count').textContent=words.filter(w=>libraryGroup(id,w)).length+(id==='saved'?lookupUI.extras().length:0);renderTopics();return;}
 const scope=q?'all':libraryScope,results=E.order(words.filter(w=>libraryGroup(scope,w)&&(!$('focus-filter').checked||libraryGroup('polysemy',w))&&(!q||[w.word,w.meaning,w.extraMeaning,sense(w.word)?.base,sense(w.word)?.focus,sense(w.word)?.phrase,...(sense(w.word)?.additional||[]).flatMap(a=>[a.meaning,a.phrase])].some(v=>typeof v==='string'&&v.toLowerCase().includes(q)))),row,{mode:sortMode});const pages=Math.max(1,Math.ceil(results.length/LIBRARY_PAGE_SIZE));libraryPage=Math.min(pages,Math.max(1,libraryPage));$('library-result-title').textContent=q?'搜索结果':(libraryLabels[scope]||Cycle.topics(words).find(g=>'topic:'+g.id===scope)?.title||'主题词群');$('library-count').textContent=(results.length+excerpts.length)+' 词';$('library-pages').hidden=pages<=1;$('library-page-label').textContent=libraryPage+' / '+pages;$('library-prev').disabled=libraryPage===1;$('library-next').disabled=libraryPage===pages;if(!results.length&&!excerpts.length&&$('path-context-results').hidden){const empty=document.createElement('div');empty.className='ww-empty';empty.textContent=q?'未找到匹配词条，请尝试其他关键词。':'当前分类暂无词条。';list.append(empty);}
 for(const w of results.slice((libraryPage-1)*LIBRARY_PAGE_SIZE,libraryPage*LIBRARY_PAGE_SIZE)){const b=document.createElement('button');b.className='word-row';const left=document.createElement('span'),n=document.createElement('strong'),m=document.createElement('small'),right=document.createElement('span'),tier=document.createElement('span'),freq=document.createElement('small');left.className='word-row-main';right.className='word-row-meta';n.textContent=w.word;m.textContent=sense(w.word)?.focus||w.meaning;left.append(n,m);const i=examInfo(w);tier.className='ww-tier';tier.dataset.level=i.level;tier.textContent=i.tier;freq.textContent=!i.exam?'暂无统计':i.exam.rank===null?'未检出':i.exam.total+' 次';right.append(tier,freq);b.append(left,right);b.onclick=()=>detail(w);list.append(b)}}
 let topicsExpanded=false;function renderTopics(){const list=$('library-topics'),groups=Cycle.topics(words,state.progress),more=$('library-topic-more');list.replaceChildren();more.hidden=groups.length<=2;more.textContent=topicsExpanded?'收起词群':'查看全部 '+groups.length+' 组词群';more.setAttribute('aria-expanded',String(topicsExpanded));more.onclick=()=>{topicsExpanded=!topicsExpanded;renderTopics();};for(const g of groups.slice(0,topicsExpanded?groups.length:2)){const b=document.createElement('button');b.type='button';b.className='ww-topic';b.dataset.topic=g.id;const title=document.createElement('strong'),wordsLabel=document.createElement('small'),progress=document.createElement('span');title.textContent=g.title;wordsLabel.textContent=g.words.join(' · ');progress.textContent=g.learned+'/'+g.words.length+' 已学';b.append(title,wordsLabel,progress);b.onclick=()=>openLibraryScope('topic:'+g.id);list.append(b);}}
function resetLibrary(){libraryScope=null;libraryPage=1;$('search').value='';$('focus-filter').checked=false;$('sort-panel').open=false;}
 function openLibraryScope(scope){resetLibrary();libraryScope=scope;renderWords();$('sheet-content').scrollTop=0;}
function detail(w,parents=[]){
 const dialog=$('detail'),audio=WordWorldPronunciation,id=w.word;
 audio.stop();
 dialog.replaceChildren();
 dialog.onclose=audio.stop;
 function el(tag,text,cls){
  const item=document.createElement(tag);
  if(text!=null)item.textContent=text;
  if(cls)item.className=cls;
  return item;
 }
 function button(text,fn,cls){
  const control=el('button',text,cls);
  control.type='button';
  control.onclick=fn;
  return control;
 }
 function back(){
  const previous=parents.at(-1);
  if(!previous){dialog.close();return;}
  detail(previous.word,parents.slice(0,-1));
  dialog.scrollTop=previous.scroll;
 }
 dialog.oncancel=event=>{event.preventDefault();back();};
 const top=el('header',null,'word-detail-head');
 const favorite=button('收藏',null,'ww-favorite');
 top.append(button(parents.length?'返回上个词':'返回词库',back,'ww11-back'),favorite);
 const title=el('h2',id);
 title.lang='en';
 const heading=el('div',null,'ww-word-heading');
 heading.append(title);
 if(w.phonetic)heading.append(el('span',w.phonetic,'detail-phonetic'));
 let wordVoice=audio.controls({word:id});
 dialog.append(top,heading,el('p',w.meaning,'detail-meaning'),wordVoice);
 const library=WordWorldExamLibrary,order=exampleOrder(id);
 let excerpt='',index=0;
 if(order.length){
  const block=el('section',null,'detail-example');
  const head=el('div'),line=el('p',null,'wl-context-text'),foot=el('div');
  const change=button('换一句',()=>{
   audio.stop();
   index=(index+1)%order.length;
   showCue();
  });
  change.hidden=order.length<2;
  head.append(el('strong','真题原句'),change);
  block.append(head,line,foot);
  dialog.append(block);
  function showCue(){
   const cue=library.context(id,order[index]);
   if(wordVoice.querySelector('.ww-voice-role')){
    const ref=library.references(id)[order[index]];
    const usage=WordWorldReading.usage(id,ref,cue);
    const current=audio.controls({word:id,cueKey:WordWorldStudyVocabulary.cueKey(ref),pos:usage?.pos,sense:usage?.sense});
    wordVoice.replaceWith(current);
    wordVoice=current;
   }
   WordWorldReading.excerpt(line,cue);
   excerpt=line.textContent;
   change.textContent='换一句 '+(index+1)+' / '+order.length;
   foot.replaceChildren();
   const note=WordWorldReading.phraseNote(id,cue);
   if(note)foot.append(note);
   foot.append(audio.controls({example:excerpt,exampleLabel:'朗读原句'}));
   lookupUI.bookmark(favorite,{term:id,excerpt});
  }
  showCue();
 }else lookupUI.bookmark(favorite,{term:id});
 const actions=el('div',null,'detail-actions');
 const lookup=button('查详细释义',()=>lookupUI.open({term:id,excerpt}),'lookup-secondary');
 const learn=button(state.activeSession?'回看这个词':'学习这个词',()=>{
  const tasks=[{id:'word:'+id,kind:'word',word:id,review:!!state.progress[id]}];
  const position=dialog.scrollTop,scroll=$('sheet-content').scrollTop;
  dialog.close();
  if(!state.activeSession){ui.start(tasks);return;}
  navigate('today');
  ui.start(tasks,false,{label:'词库',noun:'单词',after:()=>{
   navigate('library');
   $('sheet-content').scrollTop=scroll;
   detail(w,parents);
   dialog.scrollTop=position;
  }});
 },'wl-primary');
 actions.append(lookup,learn);
 dialog.append(actions);
 const passages=Path.related(pgUI.all().filter(item=>item.custom),id);
 if(passages.length){
  const panel=el('details');
  panel.open=true;
  panel.append(el('summary','相关语篇 · '+passages.length+' 组'));
  for(const g of passages)panel.append(button(g.title+' ›',()=>{dialog.close();enterPassage(g);},'path-link'));
  dialog.append(panel);
 }
 const expanded=el('details',null,'path-word-more');
 expanded.append(el('summary','重点用法、词群与能力记录'));
 const related=Cycle.topics(words).filter(g=>g.words.includes(id));
 if(related.length){
  const section=el('section',null,'ww-related');
  section.append(el('strong','关联词群'));
  for(const g of related){
   const line=el('div');
   line.append(el('small',g.title));
   for(const term of g.words.filter(term=>term!==id)){
    line.append(button(term,()=>detail(word(term),[...parents,{word:w,scroll:dialog.scrollTop}])));
   }
   section.append(line);
  }
  expanded.append(section);
 }
 const focus=sense(id);
 if(focus){
  const section=el('section',null,'ww-sense');
  section.append(el('div',focus.kind==='polysemy'?'熟词僻义':'重点搭配','ww-sense-label'),
   el('p','常见义 · '+focus.base,'ww-base'),el('strong',focus.focus),
   el('p',focus.phrase,'ww-sense-phrase'),el('p',focus.contrast));
  expanded.append(section);
 }
 const example=focus?.example||w.example;
 if(example){
  expanded.append(el('p',example),audio.controls({example}),el('p',focus?.translation||w.exampleZh));
  if(focus)expanded.append(el('small','补充学习例句','caption'));
 }
 if(focus?.additional?.length){
  const more=el('details');
  more.append(el('summary','其他重点用法'));
  for(const a of focus.additional)more.append(el('strong',a.meaning),el('p',a.phrase),el('p',a.example),el('p',a.translation));
  expanded.append(more);
 }
 const stats=el('details'),meta=el('div',null,'ww-evidence'),info=examInfo(w);
 for(const [value,label] of [
  [info.importance?'#'+info.importance:'—','综合重要性 · '+info.tier],
  [!info.exam?'暂无统计':info.exam.rank===null?'未检出':info.exam.total+' 次',info.exam?'英语一统计 · '+info.exam.years+'/16 年':'英语一统计']
 ]){
  const box=el('div');
  box.append(el('strong',value),el('small',label));
  meta.append(box);
 }
 const more=el('details');
 more.append(el('summary','查看统计口径'),el('p',!info.exam?'此词暂未核验英语一词频或排名。':
  '2010–2025 年完形、阅读 A 和翻译正文中直接出现 '+info.exam.exact+' 次，词形推断 '+info.exam.inferred+
  ' 次。英语一估计排名 '+(info.exam.rank??'未检出')+'。混合考试来源词频 '+info.sourceCount+' 次。综合重要性为启发式分级。'));
 meta.append(more);
 stats.append(el('summary','考研数据'),meta);
 expanded.append(stats);
 const practice=el('section',null,'exam-word-practice');
 for(const item of Exam.bank.filter(x=>x.word===id)){
  const p=state.skills[item.id];
  practice.append(el('div',Exam.labels[item.dimension]+' · '+(p?(p.lastRating==='again'?'待巩固':'已练习'):'未训练')));
 }
 if(practice.childElementCount){
  practice.prepend(el('h3','专项能力'));
  expanded.append(practice);
 }
 lexUI.detail(w,expanded);
 dialog.append(expanded);
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
const sheetNav=WordWorldSheets.mount({navigate:v=>navigate(v),view:()=>activeView,overview:()=>footballUI.overview()});
function navigate(v){const previous=activeView;if(previous!==v&&previous==='today'&&$('today').classList.contains('path-tools-active'))closeTools();activeView=v;if($('detail').open)$('detail').close();$('today').hidden=false;for(const n of ['library','profile'])$(n).hidden=n!==v;if(previous!==v)footballUI.onNavigate(v);render();sheetNav.sync(v,previous);}
const footballUI=WordWorldFootballUI.mount({read:()=>state.football,evidence:()=>state.evidence,analysis:()=>WordWorldStudyAnalysis.summarize({words,bank:skills,state,exam:w=>examInfo(w).exam,isPolysemy:id=>sense(id)?.kind==='polysemy',today:day()}),rosterData:()=>({words:[...words,...WordWorldFootballPath.catalog([...WordWorldPassageGroups.groups,...(state.passageGroups?.custom||[])])],state}),openWord:id=>{if(id.startsWith("ctx:")){openContextPlayer(id);return;}navigate("library");const w=word(id);if(w)detail(w)},scope:"基础词与语篇词块",focusReview:tasks=>ui.start(tasks),day,plan:matchPlan,save,navigate,renderLearning:()=>{analysisUI.render();examUI.refresh();lexUI.refresh();renderSentenceEvidence()},study:()=>{navigate("today");matchAction()}});
let sheetLessonOrigin=null;const ui=WordWorldLessonUI.mount({onStart:()=>{if(activeView!=='today'){sheetLessonOrigin={view:activeView,scroll:$('sheet-content').scrollTop};navigate('today');}footballUI.startLesson();},matchFeedback:footballUI.feedback,matchHighlight:footballUI.highlight,openRewards:footballUI.openRewards,word,examInfo,sense,
 reviewStrategy:(task,hasExample)=>task.review&&!task.repair?A.instruction({id:task.word,events:state.evidence,review:true,hasExample}).strategy:null,
 bookmark:lookupUI.bookmark,question:studyQuestion,commit:updateActiveLesson,nextLesson,taskAvailable,nextContext,nextReview:nextGroupReview,attempts:id=>state.progress[id]?.attempts||0,openContext:afterClose=>examUI.openContextTransfer(1,afterClose),recordWord(id,rating,seconds,assisted=false,cue){footballUI.begin();const prev=state.progress[id];state.progress[id]=schedule(prev,rating);if(cue)state.progress[id].lastCue=cue;if(!prev)noteNewWord(id);daily().reviews++;WordWorldLearning.appendEvidence(state.evidence,{kind:'word',id,day:day(),at:new Date().toISOString(),result:rating,delayed:!!prev&&WordWorldLearning.delayed(prev,new Date()),gapMs:WordWorldLearning.gap(prev,new Date()),assisted});track(prev?'wordReview':'newWord',seconds);footballUI.event({kind:'word',id:'word:'+id,fresh:!prev,verified:true});save()},recordSkill(id,response,seconds){footballUI.begin();const s=bySkill(id),prev=state.skills[id],q=s.variants[(prev?.attempts||0)%s.variants.length],correct=Exam.check(q,response);if(s.dimension)Lex.log(state,s,q,response,correct,'practice',new Date(),prev?Date.now()-Date.parse(prev.lastReviewed):0);state.skills[id]=schedule(prev,correct?'good':'again','ability');WordWorldLearning.appendEvidence(state.evidence,WordWorldLearning.abilityEvent(s,prev?{...prev,memory:prev}:null,{lastCorrect:correct},new Date(),day()));track(prev?'abilityReview':'newAbility',seconds);footballUI.event({kind:'skill',id:'skill:'+id,fresh:!prev,verified:true});save()},recordRepair(seconds){track('repair',seconds);save()},nextTasks:kind=>lessonTasks(false,false,kind),onClose:following=>{if(sheetLessonOrigin){const o=sheetLessonOrigin;sheetLessonOrigin=null;navigate(o.view);$('sheet-content').scrollTop=o.scroll;}else{render();if(!following&&$('pg-extra').hidden)offerCheckin();}}});
const examUI=WordWorldExamPracticeUI.mount({read:()=>state,skills,day,save,track,plan:planning,contextPlan,nextContext,commitContext,study:tasks=>ui.start(tasks),onClose:()=>render()});$("exam-passage-start").onclick=()=>enterPassage(null,true);
const lexUI=WordWorldLexicalUI.mount({read:()=>state,save,plan,study:tasks=>ui.start(tasks),word,openWord:id=>{navigate("library");detail(word(id));}});
const Path=WordWorldStudyPath;state.contextUnits=Path.normalize(state.contextUnits);
function contextBase(c,k,seconds){const id=c.base||c.term,w=word(id),prev=state.progress[id];if(!w||prev||Path.key({term:c.term,meaning:c.meaning})!==Path.key({term:id,meaning:w.meaning}))return;const now=new Date(),rating=k?'good':'again';state.progress[id]=schedule(prev,rating);if(!prev){noteNewWord(id);dayInputs().d.linked++;}daily().reviews++;WordWorldLearning.appendEvidence(state.evidence,{kind:'word',id,day:day(),at:now.toISOString(),result:rating,delayed:!!prev&&WordWorldLearning.delayed(prev,now),gapMs:WordWorldLearning.gap(prev,now),assisted:true});track(prev?'wordReview':'newWord',seconds);footballUI.event({kind:'word',id:'word:'+id,fresh:!prev,verified:true});save();return true;}
function relatedTasks(g){const ids=new Set(g.cards.map(c=>c.base||c.term)),p=planning(),rows=p.skills.filter(s=>ids.has(s.word)&&(s.due||s.eligible)).sort((a,b)=>Number(!!b.due)-Number(!!a.due));const tasks=[],seen=new Set();let left=p.remaining;for(const s of rows){const cost=s.due?p.costs.abilityReview:(p.costs.newAbility||p.costs.abilityReview);if(tasks.length>=3||left<cost)break;if(seen.has(s.word))continue;seen.add(s.word);left-=cost;tasks.push({id:'skill:'+s.id,kind:'skill',word:s.word,skillId:s.id,due:s.due});}return tasks;}
function relatedTraining(g){const tasks=relatedTasks(g);if(tasks.length)ui.start(tasks);}
function refreshTools(){
 pgUI.refreshHub(mode=>enterPassage(null,mode));
 const t=WordWorldBackTranslation.totals(state.backTranslation,day());
 const drills=[
  {id:'word-recall',...pgUI.recallSummary()},
  {id:'dictation',...pgUI.recallSummary(true)},
  {id:'translation',label:pgUI.translationSummary(),priority:t.pending?6:t.due?5:0}
 ];
 const best=drills.reduce((a,b)=>a.priority>=b.priority?a:b);
 for(const entry of drills){
  const button=$(entry.id+'-start'),picked=best===entry&&best.priority>0;
  button.querySelector('.practice-pick')?.remove();
  if(picked){
   const tag=document.createElement('em');
   tag.className='practice-pick';
   tag.textContent='建议先练';
   button.querySelector('strong').append(tag);
  }
  $(entry.id+'-info').textContent=picked&&entry.reason?entry.reason:entry.label;
 }
 const route=skillRoute(),skill=$('skill-start');
 const otherGroup=route.active?.lesson.tasks.some(t=>t.kind==='word');
 const ready=route.kind==='base';
 skill.disabled=!ready&&(!route.active||otherGroup);
 skill.querySelector('strong').textContent=route.active&&!otherGroup?'继续用法专项':route.dueCount?'复习到期用法':'用法专项';
 $('skill-info').textContent=ready?route.tasks.length+' 项 · 约 '+Math.max(1,Math.ceil(route.seconds/60))+' 分钟':
  otherGroup?'完成当前学习组后开放':route.active?'接着上次的进度练习':route.dueCount?'今日剩余时间不足，已保留到期任务':'学过相关词汇后，按计划安排';
 for(const id of ['sentence-start','exam-transfer-start','lex-repair-start']){
  $(id).hidden=$(id).disabled||!!route.active||storageBlocked;
 }
}
function openTools(){
 $('pg-extra').hidden=false;
 $('today').classList.add('path-tools-active');
 refreshTools();
 window.scrollTo(0,0);
}
function closeTools(){ $('pg-extra').hidden=true;$('today').classList.remove('path-tools-active');window.scrollTo(0,0);}
let passageOrigin=null;function enterPassage(g,papers=false){passageOrigin=activeView==='today'&&!$('today').classList.contains('path-tools-active')?null:{view:activeView,scroll:activeView==='today'?window.scrollY:$('sheet-content').scrollTop,tools:$('today').classList.contains('path-tools-active')};navigate('today');closeTools();if(g)pgUI.start(g);else if(papers)pgUI.openPapers(papers);else pgUI.menu();}
function closePassage(){const origin=passageOrigin;passageOrigin=null;if(origin){navigate(origin.view);if(origin.archive)$('my-learning').click();if(origin.tools)openTools();if(origin.view==='today')window.scrollTo(0,origin.scroll);else $('sheet-content').scrollTop=origin.scroll;}else{render();offerCheckin();}}
const FP=WordWorldFootballPath,F=WordWorldFootball,FC=WordWorldFootballCollection;
function pathMatchStart(g,r){const path=FP.objective(g,r);if(!path)return;const base=matchPlan(),remaining=Math.max(0,base.remaining-DA.estimate(g,r,base.costs,state.passageTiming||[])),due=path.mode==='recruit'&&remaining>0?base.due.filter(x=>x.cost<=remaining):[];F.start(state.football,day(),{...base,path,due,remaining});save();footballUI.refresh();}
function pathMatchFinish(g,r){const s=state.football,m=F.current(s,day());if(!m||m.closed||!FP.eligibleCompletion(m.path,g,r))return null;const before=FC.matchSnapshot(m,F);if(!F.record(s,day(),{kind:'passage',id:m.path.id,fresh:m.path.mode==='recruit'}))return null;m.pathResult={correct:r.last.correct,total:r.last.total,quiz:r.last.quiz};const h=FC.matchHighlight(before,FC.matchSnapshot(m,F),s.openedPacks);if(h)h.detail=(m.path.mode==='recruit'?'语篇任务完成':'到期语篇复习完成')+' · 首次提取 '+r.last.correct+'/'+r.last.total+(F.score(m).complete?' · 联赛 +3 分':'');save();footballUI.refresh();return h;}
function matchAction(){$('pg-start').click();}
function pathPlayerStatus(c){const catalog=[...words,...FP.catalog(pgUI.all())],id=FP.cardId(c),packs=FC.packs(state.football.matches,catalog,undefined,skills),owned=packs.some(p=>state.football.openedPacks.includes(p.id)&&p.words.includes(id));if(!owned)return null;const w=catalog.find(w=>w.id===id),p=FP.player(w,state);return 'WORD FC · '+(p.failed?'待巩固':p.group==='starter'?'首发球员':'轮换球员');}
function pathMatchStatus(g){if(!g)return null;const m=F.current(state.football,day());if(!m)return null;const v=F.score(m);return 'WORD FC  '+v.home+' : '+v.away;}
function openContextPlayer(id){const w=FP.catalog(pgUI.all()).find(x=>x.id===id);if(!w)return;const g=pgUI.all().find(x=>x.id===state.contextUnits[w.contextKey]?.group)||pgUI.all().find(x=>w.groupIds.includes(x.id));if(!g)return;const d=$('detail');d.replaceChildren();const close=document.createElement('button');close.type='button';close.className='detail-close';close.textContent='关闭';close.onclick=()=>d.close();const title=document.createElement('h2');title.textContent=w.word;const meaning=document.createElement('p');meaning.textContent=w.meaning;const example=document.createElement('p');example.textContent=g.cards.find(c=>FP.cardId(c)===id)?.example||'';const play=document.createElement('button');play.type='button';play.className='path-link';play.textContent='学习相关语篇 · '+g.title+' ›';play.onclick=()=>{d.close();enterPassage(g);};d.append(close,title,meaning,example,play);if(!d.open)d.showModal();d.scrollTop=0;}
function wordsOn(date){
 return Migration.newWordsOn(state,date).filter(id=>word(id));
}
function todayWords(){return wordsOn(day());}
function noteNewWord(id){
 const record=daily();
 record.newWords=[...todayWords(),id];
 record.new++;
}
function recapWords(ids,date,after){
 const tasks=ids.map(id=>({id:'word:'+id,kind:'word',word:id}));
 const label=date===day()?'今日':Number(date.slice(5,7))+' 月 '+Number(date.slice(-2))+' 日';
 if(tasks.length)ui.start(tasks,false,{label,after});
}
function recapToday(){recapWords(todayWords(),day());}
function studyExamWords(ids,examGroup){
 const ordered=ids.filter(id=>word(id)).sort((a,b)=>Number(!!state.progress[a])-Number(!!state.progress[b]));
 const tasks=ordered.slice(0,6).map(id=>({id:'word:'+id,kind:'word',word:id,review:!!state.progress[id],examGroup}));
 if(tasks.length)ui.start(tasks,false,state.activeSession?{label:'本篇',noun:'重点词'}:false);
}
const pgUI=WordWorldPassageGroupsUI.mount({word,examInfo,studyExamWords,dailyRoute:adaptiveRoute,startDaily:startToday,renderDaily:renderDailyAdaptive,assignPassage,finishPassage,matchStart:pathMatchStart,matchFinish:pathMatchFinish,matchStatus:pathMatchStatus,playerStatus:pathPlayerStatus,openRewards:footballUI.openRewards,read:()=>state,save,track,planning,onClose:closePassage,baseDue:()=>due().length,recapCount:()=>todayWords().length,startRecap:recapToday,baseReview:(review=true,manual=false)=>{const tasks=lessonTasks(review,manual);if(tasks.length)ui.start(tasks);},recordBase:contextBase,recordOutput:(c,g,k)=>{Path.record(state.contextUnits,c,g,k);},recordReading:(g,k,part='comprehension')=>{if(!g.practiceId)return;const id=g.practiceId+':'+part;if(!state.passageHistory.reading.some(e=>e.id===id))state.passageHistory.reading.push({id,correct:k,at:new Date().toISOString()});},recordSelf:(g,part)=>{const id=g.practiceId+':'+part;if(!state.passageHistory.self.some(e=>e.id===id))state.passageHistory.self.push({id,at:new Date().toISOString(),reviewed:true});save();},relatedTraining,hasRelated:g=>relatedTasks(g).length>0});$('reading-open').onclick=pgUI.openReading;$('pg-tools').onclick=openTools;$('translation-start').onclick=()=>enterPassage(null,'back-translation');$('pg-tools-back').onclick=closeTools;$('pg-personal').onclick=()=>enterPassage();$('roadmap-edit').onclick=()=>editRoadmap(true);$('roadmap-cancel').onclick=()=>editRoadmap(false);$('roadmap-form').onsubmit=e=>{e.preventDefault();const exam=$('roadmap-exam').value,reserve=Number($('roadmap-reserve').value);if(exam&&(!RM.validDate(exam)||RM.offset(day(),exam)<0||RM.offset(day(),exam)>366)){$('roadmap-form-error').textContent='请选择今天起一年内的日期。';return;}state.roadmap={exam,reserve};resetAdaptiveDay();save();editRoadmap(false);render();renderRoadmap();};
$('library-papers').onclick=()=>enterPassage(null,true);
document.querySelector('.app').append($('detail'),$('exam-dialog'));
const overviewPanel=$('sa-overview-panel');
overviewPanel.append(overviewPanel.querySelector('.sa-coverage-card'));
const settingsPanel=$('my-settings-panel');
settingsPanel.prepend($('my-roadmap'));
$('my-settings').hidden=true;
const context=document.createElement('p');
context.id='path-archive-context';
$('ui-archive-ability').prepend(context);
$('word-recall-start').onclick=()=>enterPassage(null,'word-recall');
$('date').onclick=()=>$('calendar-open').click();
$('dictation-start').onclick=()=>enterPassage(null,'dictation');
for(const mode of ['word-recall','dictation','translation']){
 $('sa-'+mode+'-open').onclick=()=>{
  passageOrigin={view:'profile',scroll:$('sheet-content').scrollTop,archive:true};
  navigate('today');
  pgUI.openPapers(mode==='translation'?'back-translation-history':mode);
 };
}
$('pg-review').onclick=()=>pgUI.review();
const checkinShare=WordWorldCheckinShare.mount({read:()=>state,day});
const calendar=WordWorldCalendar.mount({read:()=>state,day,word,wordsOn,recap:recapWords});
const checkinButton=$('daily-checkin');
checkinButton.onclick=()=>checkinShare.open();
function reminderState(p=wordPlan()){
 const lesson=state.activeSession?.lesson;
 const active=lesson&&lesson.index<lesson.tasks.length;
 const focus=active?'resume':p.due.length?'review':p.practiceDue?'practice':'study';
 return {day:day(),completed:!storageBlocked&&p.met,focus};
}
const dailyReminders=WordWorldDailyReminders.mount(settingsPanel,reminderState,()=>{
 if(activeView!=='today'||document.querySelector('dialog[open]')||!$('wl-shell').hidden||!$('pg-dialog').hidden||!$('pg-extra').hidden)return false;
 navigate('profile');
 $('sheet-settings-tab').click();
 return true;
});
syncDailyTools=p=>{
 checkinButton.hidden=!calendar.refresh();
 dailyReminders.sync(reminderState(p));
};
offerCheckin=()=>{
 const today=day();
 if(state.lastCheckinPrompt===today||document.querySelector('dialog[open]')||!reminderState().completed)return;
 if(checkinShare.open()){state.lastCheckinPrompt=today;save();}
};
const analysisUI=WordWorldStudyAnalysisUI.mount({
 read:()=>({words,bank:skills,state,exam:w=>examInfo(w).exam,isPolysemy:id=>sense(id)?.kind==='polysemy',today:day()}),
 scope:words.length+' 词 · 完整考研词库与补充词',
 open:id=>{navigate('library');$('search').value=id;$('focus-filter').checked=false;renderWords();detail(word(id));},
 study:()=>{navigate('today');startToday();},
 route:adaptiveRoute,
 hasCue:id=>WordWorldExamLibrary.references(id).length>0,
 reread:ids=>{
  passageOrigin={view:'profile',scroll:$('sheet-content').scrollTop,archive:true};
  navigate('today');
  pgUI.openReading(ids);
 }
});
document.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{sortMode=b.dataset.sort;libraryPage=1;$('sort-label').textContent=b.textContent;$('sort-panel').open=false;document.querySelectorAll('[data-sort]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));if($('detail').open)$('detail').close();renderWords()});
let displayedDay,midnightTimer;
function refreshDay(){
 clearTimeout(midnightTimer);
 const now=new Date(),today=day();
 if(displayedDay!==today){
  const changed=!!displayedDay;
  displayedDay=today;
  $('date').textContent=new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',weekday:'short'}).format(now).replace('周','  周');
  if(changed)render();
 }
 const tomorrow=new Date(now);
 tomorrow.setHours(24,0,0,50);
 midnightTimer=setTimeout(refreshDay,Math.max(1000,tomorrow-now));
}
refreshDay();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDay();});
window.addEventListener('pageshow',refreshDay);
$('skill-start').onclick=()=>startToday(true);$('search').oninput=()=>{if($('detail').open)$('detail').close();libraryScope=null;libraryPage=1;$('focus-filter').checked=false;renderWords()};$('focus-filter').onchange=()=>{if($('detail').open)$('detail').close();libraryPage=1;renderWords()};document.querySelectorAll('[data-library-scope]').forEach(b=>b.onclick=()=>openLibraryScope(b.dataset.libraryScope));$('library-back').onclick=()=>{resetLibrary();renderWords();$('sheet-content').scrollTop=0};$('library-clear').onclick=()=>{resetLibrary();renderWords();$('search').focus()};$('library-prev').onclick=()=>{libraryPage--;renderWords();$('library-result-title').scrollIntoView({block:'start'})};$('library-next').onclick=()=>{libraryPage++;renderWords();$('library-result-title').scrollIntoView({block:'start'})};$('goal').onchange=()=>{state.goal=Number($('goal').value);resetAdaptiveDay();save();render()};$('budget').onchange=()=>{state.budget=Number($('budget').value);resetAdaptiveDay();save();render()};document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{navigate(b.dataset.view);if(b.dataset.view==='profile')footballUI.overview();});
/* @include app/js/back-navigation.js */
render();

WordWorldVocabularySizeUI.mount({read:()=>state,save,onComplete:render});

/* @include app/js/app-update.js */
/* @include app/js/app-update-ui.js */
WordWorldUpdateUI.mount(settingsPanel);

// Backup recovery uses the same write lock as study and settings.
/* @include app/js/backup-ui.js */
WordWorldBackupUI.mount({
 migration:Migration, writer:stateWrites, read:()=>state, day, storage:localStore,
 blocked:storageBlocked, migrated:restored.source==='legacy',validateSaved:validateExamSave,
 inspect:text=>Migration.inspectImport(text,words,skills,WordWorldLegacyAbilities,validateExamSave)
});
if(unsupportedSession)$('status').textContent='上次学习组格式无法恢复，已保存的词汇和作答记录仍可使用。';

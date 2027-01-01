/* @include src/pilot-catalog.js */
/* @include app/js/vocabulary-catalog.js */
/* @include src/catalog-data.js */
window.WWPreviewWords=WordWorldCatalog.merge(window.WWPreviewWords,window.WordWorldOriginalVocabulary);
/* @include app/js/full-catalog.js */
/* @data data/full-catalog */
{const full=WordWorldFullCatalog.integrate(WordWorldFullVocabulary,WordWorldFullExam,WWPreviewWords);window.WWPreviewWords=full.words;window.WWPreviewExam=full.exam;}
/* Original pedagogical glosses and examples. Word-level exam counts are not sense frequencies. */
(function(root,factory){const data=factory();if(typeof module==='object'&&module.exports)module.exports=data;else root.WordWorldExamSenses=data;})(typeof window==='undefined'?null:window,function(){
 const rows=[
 ['address','地址；称呼','v. 处理，应对','address a problem','The policy fails to address the underlying causes.','这项政策未能解决根本原因。','address a problem ≠ an email address'],
 ['account','账户','v. 解释……的原因','account for a change','Several factors account for the difference.','几个因素解释了这一差异。','account for = 解释原因或占比例；take into account = 考虑到'],
 ['issue','问题；议题','v. 发布，发行','issue a warning','The agency issued a warning.','该机构发布了警告。','an important issue 是名词；issue a statement 是动词'],
 ['substantial','实质性的','adj. 大量的，相当可观的','substantial savings','The change led to substantial savings.','这一改变带来了可观的节省。','substantial evidence 可表示大量或充分的证据'],
 ['assume','假定','v. 承担（职责）；呈现','assume responsibility','Managers must assume responsibility for their decisions.','管理者必须为自己的决定承担责任。','assume that + 从句：假定；assume a role：担任角色'],
 ['attribute','属性；特征','v. 将……归因于','attribute A to B','They attribute the increase to better public transport.','他们把增长归因于更好的公共交通。','attribute A to B：把结果 A 归因于原因 B'],
 ['subject','主题；学科','adj. 受……约束；可能遭受','be subject to approval','The proposal is subject to approval.','该提案须经批准。','subject to change：可能变动；subject 作名词时也可指受试者'],
 ['conduct','行为；举止','v. 开展，实施','conduct a survey','The researchers conducted a survey.','研究人员开展了一项调查。','conduct research / an experiment：开展研究 / 实验'],
 ['benefit','益处；福利','v. 从……获益','benefit from','Many workers benefit from flexible hours.','许多员工从弹性工作时间中获益。','benefit from A：从 A 获益；benefit A：使 A 受益'],
 ['claim','声称；主张','v. 要求；索取','claim compensation','Residents can claim compensation for their losses.','居民可以要求损失赔偿。','claim that：声称；claim compensation：要求赔偿'],
 ['charge','收费；充电','负责，管理（词块）','in charge of','She is in charge of the project.','她负责这个项目。','in charge of：负责；a charge of theft：盗窃指控'],
 ['decline','下降，衰退','v. 婉拒','decline an offer','She declined the offer of a promotion.','她婉拒了升职的提议。','a decline in sales：销售下降；decline an invitation：拒绝邀请'],
 ['approach','接近','n. 方法，途径','an approach to solving a problem','A different approach may be needed.','可能需要另一种方法。','approach to + 名词或动名词：……的方法'],
 ['evidence','证据','n. 支持判断的依据','evidence to support a claim','There is little evidence to support the claim.','几乎没有证据支持这一主张。','evidence 通常不可数；a piece of evidence 表示一条证据'],
 ['maintain','维持；保养','v. 坚持认为，主张','maintain that','The authors maintain that the policy is effective.','作者坚持认为这项政策有效。','maintain a system：维护系统；maintain that：坚持认为'],
 ['significant','重要的','adj. 显著的；数量可观的','a significant difference','The findings suggest a significant difference.','研究结果表明存在显著差异。','statistically significant 专指统计上显著，不必然表示实际影响大'],
 ['context','语境','n. 背景，环境','in the context of','The findings must be understood in their historical context.','这些发现必须放在历史背景下理解。','in the context of：在……背景下'],
 ['obtain','得到','v. 存在，通行（正式用法）','conditions that obtain','Different conditions obtain in rural areas.','农村地区存在不同的条件。','obtain data：获得数据；conditions obtain：条件存在'],
 ['contribute','贡献；捐助','v. 促成，是……的成因之一','contribute to','Several factors contribute to the problem.','几个因素促成了这一问题。','contribute to + 名词或动名词，不一定是正面贡献'],
 ['interpret','解释；口译','v. 将……理解为','interpret A as B','Readers may interpret the passage differently.','读者可能对这段文字有不同理解。','interpret A as B：把 A 理解为 B'],
 ['object','物体；目标','v. 反对','object to doing','Some residents object to the plan.','一些居民反对这一计划。','object to + 名词或动名词；注意名词与动词重音'],
 ['view','景色；观点','v. 将……看作','view A as B','Many people view education as an investment.','许多人把教育视为一项投资。','view A as B：把 A 看作 B'],
 ['fine','好的；精细的','n. 罚款；v. 处以罚款','pay a fine','The company was ordered to pay a fine.','该公司被责令支付罚款。','a fine distinction：细微区别；pay a fine：缴纳罚款'],
 ['rate','比率；速度','v. 评价，评级','rate A as B','Participants rated the service as satisfactory.','参与者认为服务令人满意。','growth rate：增长率；rate A as B：将 A 评为 B'],
 ["concern","关心；涉及","n. 担忧；令人担忧的事","a growing concern","Privacy is a growing concern among users.","隐私问题越来越令用户担忧。","concern about 表示对……的担忧；as far as X is concerned 表示就 X 而言。"],
 ["appeal","呼吁；吸引","n. 上诉；v. 提起上诉","appeal against a decision","The company appealed against the ruling.","公司对该裁决提起了上诉。","appeal to consumers：吸引消费者；appeal against a ruling：对裁决上诉。"],
 ["figure","数字；人物","v. 认为；估计","figure that","I figured that the plan would cost too much.","我估计该计划成本会过高。","figure that：认为；figure out：弄清楚；a public figure：公众人物。"],
 ["impose","强加于","v. 征收；施加（限制）","impose restrictions on","The government imposed restrictions on water use.","政府对用水施加了限制。","impose a tax on：对……征税；impose restrictions on：限制……。"],
 ["extend","延伸；延展","v. 延长（期限）；提供","extend a deadline","The university agreed to extend the deadline.","大学同意延长截止日期。","extend a deadline：延长期限；extend an invitation：发出邀请。"],
 ["reflect","反射；反映","v. 仔细思考","reflect on","Students were asked to reflect on their experiences.","学生被要求认真思考自己的经历。","reflect changes：反映变化；reflect on a decision：反思决定。"],
 ["engage","吸引；使参加","v. 参与；从事","engage in debate","Citizens should be able to engage in public debate.","公民应当能够参与公共讨论。","engage in：参与；engage with：与……互动或认真处理。"],
 ["observe","观察","v. 遵守（规则或习俗）","observe the rules","All visitors must observe the safety rules.","所有访客都必须遵守安全规则。","observe an animal：观察动物；observe the law：遵守法律。"],
 ["bear","携带；承受","v. 负担（成本或责任）","bear the cost","Consumers may have to bear the extra cost.","消费者可能不得不承担额外成本。","bear responsibility：承担责任；bear in mind：牢记。"],
 ["appreciate","欣赏；感激","v. 充分认识到；理解","appreciate the importance of","We need to appreciate the complexity of the problem.","我们需要充分认识这个问题的复杂性。","appreciate your help：感谢帮助；appreciate the risks：认识到风险。"],
 ["hold","握着；坚持","v. 认为；主张","hold the view that","Some economists hold the view that prices will rise.","一些经济学家认为价格会上涨。","hold a meeting：举行会议；hold that：主张，认为。"],
 ["draw","画画","v. 得出（结论）；引起","draw a conclusion","It is too early to draw a firm conclusion.","现在下定论还为时过早。","draw a conclusion：得出结论；draw attention to：引起对……的注意。"]
 ];
 const polysemy=new Set(['address','account','issue','assume','attribute','subject','conduct','claim','charge','decline','maintain','obtain','object','view','fine','rate',"concern","appeal","figure","observe","bear","appreciate","hold","draw"]);
 const additional={
  account:[{id:'account-proportion',meaning:'占（比例）',phrase:'account for 40% of the total',example:'Online sales account for 40% of total revenue.',translation:'线上销售占总收入的40%。'}],
  subject:[{id:'subject-participant',meaning:'受试者；研究对象',phrase:'research subjects',example:'Each subject completed a questionnaire.',translation:'每名受试者填写了一份问卷。'}],
  fine:[{id:'fine-distinction',meaning:'细微的；精细的',phrase:'a fine distinction',example:'There is a fine distinction between the two concepts.',translation:'这两个概念之间存在细微差别。'}]
 };
 return Object.fromEntries(rows.map(([word,base,focus,phrase,example,translation,contrast])=>[word,{word,base,focus,phrase,example,translation,contrast,additional:additional[word]||[],kind:polysemy.has(word)?'polysemy':'usage',source:'原创学习释义与例句；未核实义项考频'}]));
});
/* Independent use-focused items for words not covered by the original skill bank. */
(function(){if(typeof window==='undefined')return;
 const specs=[
 ['decline-sense','decline','context','decline an offer：婉拒提议',[['The applicant declined the offer.','declined',['下降','婉拒','申请','提高'],1],['She declined an invitation to the conference.','declined',['参加','发出','婉拒','取消'],2]]],
 ['assume-sense','assume','context','assume responsibility：承担责任',[['The agency will assume responsibility for the project.','assume',['推测','承担','放弃','检查'],1],['She assumed a leading role in the negotiations.','assumed',['担任','想象','拒绝','评价'],0]]],
 ['maintain-sense','maintain','context','maintain that：坚持认为',[['The authors maintain that the policy is effective.','maintain',['维护设备','坚持认为','降低','记录'],1],['Some critics maintain that the evidence is insufficient.','maintain',['计算','保养','坚持认为','忽略'],2]]],
 ['attribute-collocation','attribute','collocation','attribute A to B：将 A 归因于 B',[['Researchers attribute the decline ___ rising costs.','',['for','with','to','of'],2],['They attributed the improvement ___ better training.','',['to','at','for','by'],0]]],
 ['approach-collocation','approach','collocation','an approach to doing：做某事的方法',[['We need a new approach ___ solving the problem.','',['for','to','of','by'],1],['The paper proposes an approach ___ measuring inequality.','',['at','from','to','with'],2]]],
 ['contribute-sense','contribute','context','contribute to：促成，不一定是正面贡献',[['Poor planning contributed to the delays.','contributed to',['促成','预防','取消','预测'],0],['Lack of sleep can contribute to poor concentration.','contribute to',['提高','替代','导致','减轻'],2]]],
 ['rate-sense','rate','context','rate A as B：将 A 评为 B',[['Participants rated the service as satisfactory.','rated',['收费','评价','加速','计算'],1],['Most reviewers rated the film highly.','rated',['租用','下载','评价','播放'],2]]],
 ['claim-sense','claim','context','claim compensation：要求赔偿',[['Residents may claim compensation for their losses.','claim',['要求','放弃','测量','支付'],0],['Workers can claim benefits if they meet the conditions.','claim',['扣除','申请领取','捐赠','拒绝'],1]]],
 ["concern-worry","concern","context","concern about 表示对……的担忧；as far as X is concerned 表示就 X 而言。",[["The cost of housing remains a major concern.","concern",["关注的具体措施","令人担忧的问题","商业公司","研究结论"],1],["Safety concerns delayed the project.","concerns",["担忧","赞同","预算","承诺"],0]]],
 ["appeal-legal","appeal","context","appeal to consumers：吸引消费者；appeal against a ruling：对裁决上诉。",[["The defendant decided to appeal against the verdict.","appeal",["求助","上诉","吸引","赞成"],1],["The court rejected his appeal.","appeal",["呼吁","提案","上诉","吸引力"],2]]],
 ["figure-think","figure","context","figure that：认为；figure out：弄清楚；a public figure：公众人物。",[["She figured that the train would be late.","figured",["计算票价","认为","描绘","公布"],1],["We figured that demand would fall.","figured",["赞美","绘制","估计","拒绝"],2]]],
 ["impose-restriction","impose","context","impose a tax on：对……征税；impose restrictions on：限制……。",[["The city imposed a tax on plastic bags.","imposed",["取消","征收","退还","调查"],1],["The rules impose limits on advertising.","impose",["放宽","审查","施加","撤销"],2]]],
 ["extend-deadline","extend","context","extend a deadline：延长期限；extend an invitation：发出邀请。",[["The editor agreed to extend the deadline by a week.","extend",["缩短","延长","宣布","遵守"],1],["They extended the lease for another year.","extended",["终止","签订","延长","检查"],2]]],
 ["reflect-think","reflect","context","reflect changes：反映变化；reflect on a decision：反思决定。",[["Take time to reflect on the reasons for the failure.","reflect on",["反射","认真思考","记录","忽略"],1],["She reflected on what she had learned.","reflected on",["拒绝","背诵","反思","报告"],2]]],
 ["engage-participate","engage","context","engage in：参与；engage with：与……互动或认真处理。",[["Young people engage in volunteer work.","engage in",["避免","参与","阻止","评价"],1],["Researchers engage in discussions across disciplines.","engage in",["结束","旁观","参与","限制"],2]]],
 ["observe-obey","observe","context","observe an animal：观察动物；observe the law：遵守法律。",[["Drivers must observe the speed limit.","observe",["观察","遵守","提高","取消"],1],["The company failed to observe the regulations.","observe",["修改","制定","遵守","公布"],2]]],
 ["bear-cost","bear","context","bear responsibility：承担责任；bear in mind：牢记。",[["Who will bear the cost of repairs?","bear",["估算","承担","免除","减少"],1],["The firm bears responsibility for the damage.","bears",["逃避","转移","承担","否认"],2]]],
 ["appreciate-understand","appreciate","context","appreciate your help：感谢帮助；appreciate the risks：认识到风险。",[["Few people appreciate the scale of the challenge.","appreciate",["感谢","充分认识","解决","夸大"],1],["The public may not appreciate the risks involved.","appreciate",["降低","接受","认识到","回避"],2]]],
 ["hold-believe","hold","context","hold a meeting：举行会议；hold that：主张，认为。",[["Some scholars hold that the theory is incomplete.","hold",["握住","主张","限制","延期"],1],["They hold the view that education is a public good.","hold",["举办","暂停","持有（观点）","检查"],2]]],
 ["draw-conclusion","draw","context","draw a conclusion：得出结论；draw attention to：引起对……的注意。",[["The researchers drew a conclusion from the data.","drew",["画出","得出","推翻","质疑"],1],["We cannot draw reliable conclusions from one case.","draw",["吸引","绘画","得出","回避"],2]]],
 ["account-proportion","account","context","account for：占某个总量的比例，与解释原因不同。",[["Exports account for a third of total revenue.","account for",["解释原因","占比例","扣除","预计"],1],["Women account for nearly half of the workforce.","account for",["申请","照顾","占比例","描述"],2]]],
 ["subject-participant","subject","context","subject：研究中的受试者。",[["Each subject completed a short questionnaire.","subject",["主题","受试者","课程","物品"],1],["The subjects were randomly assigned to two groups.","subjects",["学科","话题","受试者","理论"],2]]],
 ["fine-distinction","fine","context","fine：细微的，精细的；不同于罚款。",[["There is a fine distinction between the two concepts.","fine",["罚款","细微的","健康的","晴朗的"],1],["The instrument can detect fine differences in temperature.","fine",["严重的","昂贵的","细微的","良好的"],2]]]
 ];
 const extra=specs.map(([id,word,skill,explanation,variants])=>({id,word,skill,explanation,variants:variants.map(([prompt,target,options,correct])=>({prompt,target,options,correct}))}));
 for(const key of ['WORD_WORLD_ABILITIES','WWPreviewSkills'])if(Array.isArray(window[key])){const ids=new Set(window[key].map(i=>i.id));window[key].push(...extra.filter(i=>!ids.has(i.id)));}
})();

/* Learning policy: scheduling capacity and evidence are separate from FSRS. */
(function(root, factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.WordWorldLearning=api;
})(typeof window==='undefined'?null:window, function(){
 'use strict';
 const DAY=86400000, MAX_EVENTS=5000;
 const COST={wordReview:15,newWord:35,ability:40,diagnostic:25,familiar:12};
 const SKILLS=['context','collocation','spelling'];
 const budgetMinutes=value=>[10,15,20,30,45,60,90,120].includes(Number(value))?Number(value):30;
 const integer=value=>Number.isSafeInteger(value)&&value>=0?value:0;
 function normalizeEvidence(raw){
  if(!Array.isArray(raw))return [];
  return raw.slice(-MAX_EVENTS).filter(e=>e&&typeof e.id==='string'&&e.id.length>0&&e.id.length<=180&&
   typeof e.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(e.day)&&Number.isFinite(Date.parse(e.at))&&(
   (e.kind==='word'&&['again','hard','good','easy'].includes(e.result))||
   (e.kind==='ability'&&SKILLS.includes(e.skill)&&typeof e.correct==='boolean'&&Number.isSafeInteger(e.variant)&&e.variant>=0)||
   (e.kind==='diagnostic'&&['unknown','partial','accurate'].includes(e.result))||
   (e.kind==='familiar'&&e.result==='known'))).slice(-MAX_EVENTS).map(e=>({
    kind:e.kind,id:e.id,day:e.day,at:e.at,...(Number.isFinite(e.gapMs)&&e.gapMs>=DAY&&e.delayed===true?{gapMs:e.gapMs}:{}),...(e.kind==='ability'?{skill:e.skill,correct:e.correct,variant:e.variant,first:e.first===true,delayed:e.delayed===true&&e.first!==true,novel:e.novel===true&&e.delayed===true&&e.first!==true}:{result:e.result,...(e.kind==='word'?{delayed:e.delayed===true,assisted:e.assisted===true}:{})})
   }));
 }
 function appendEvidence(events,event){
  const valid=normalizeEvidence([event]);if(!valid.length)throw Error('Invalid learning evidence');
  events.push(valid[0]);if(events.length>MAX_EVENTS)events.splice(0,events.length-MAX_EVENTS);
 }
 function gap(previous,now){const last=Date.parse(previous?.lastReviewed),ms=now.getTime()-last;return Number.isFinite(ms)&&ms>=DAY?ms:undefined;}
 function delayed(previous,now){return gap(previous,now)!==undefined;}
 function abilityEvent(item,previous,result,now,day){
  const n=integer(previous?.attempts),isDelayed=!!previous&&delayed(previous.memory,now);
  return {kind:'ability',id:item.id,skill:item.skill,day,at:now.toISOString(),correct:result.lastCorrect===true,
   variant:n%item.variants.length,first:!previous,delayed:isDelayed,gapMs:gap(previous?.memory,now),novel:isDelayed&&n>0&&n<item.variants.length};
 }
 function knownAuditDates(events){
  const dates=new Map();
  for(const e of events)if((e.kind==='diagnostic'&&e.result==='accurate')||e.kind==='familiar'){
   const at=Date.parse(e.at);if(Number.isFinite(at)&&at>(dates.get(e.id)??-Infinity))dates.set(e.id,at);
  }
  return dates;
 }
 function knownAuditDue(events,id,now,days=30){
  const dates=events instanceof Map?events:knownAuditDates(events);
  return !dates.has(id)||now.getTime()-dates.get(id)>=days*DAY;
 }
 function evidenceSummary(events,items){
  const scoped=new Map(items.map(item=>[item.id,item.skill]));
  const metric=()=>({correct:0,total:0});
  const result=Object.fromEntries(SKILLS.map(skill=>[skill,{first:metric(),delayed:metric(),novel:metric()}]));
  const firstSeen=new Set(),wordRecall=metric();
  const add=(m,correct)=>{m.total++;m.correct+=Number(correct)};
  for(const e of events){
   if(e.kind==='word'&&e.delayed&&!e.assisted)add(wordRecall,e.result!=='again');
   if(e.kind!=='ability'||scoped.get(e.id)!==e.skill)continue;
   const r=result[e.skill];
   if(e.first&&!firstSeen.has(e.id)){firstSeen.add(e.id);add(r.first,e.correct)}
   if(e.delayed&&!e.first)add(r.delayed,e.correct);
   if(e.novel&&e.delayed&&!e.first)add(r.novel,e.correct);
  }
  return {skills:result,wordRecall};
 }
 function estimateSpent(daily,events,day){
  const newWords=integer(daily?.new),reviews=Math.max(0,integer(daily?.reviews)-newWords);
  let seconds=newWords*COST.newWord+reviews*COST.wordReview;
  for(const e of events)if(e.day===day&&e.kind!=='word')seconds+=COST[e.kind]||0;
  return seconds;
 }
 // Reserve time for all current due items, including ones from other books.
 // A budget is a new-work ceiling, never a deletion of a due FSRS task.
 function plan({dueWords=[],dueSkills=[],dueMaterials=[],materialSpent=0,newWords=0,newSkills=0,goal=20,daily={},events=[],day,budget=30}){
  const spent=estimateSpent(daily,events,day)+integer(materialSpent),remaining=Math.max(0,budgetMinutes(budget)*60-spent);
  const debt=dueWords.length*COST.wordReview+dueSkills.length*COST.ability+dueMaterials.length*COST.ability;
  const available=Math.max(0,remaining-debt);
  const wordGoal=Math.min(integer(newWords),Math.max(0,integer(goal)-integer(daily.new)));
  // A configurable starting heuristic: reserve up to one quarter for new skill work.
  const reserved=wordGoal?Math.floor(available*.25):available;
  let skillNew=Math.min(integer(newSkills),6,Math.floor(reserved/COST.ability));
  let wordNew=Math.min(wordGoal,Math.floor((available-skillNew*COST.ability)/COST.newWord));
  skillNew=Math.min(integer(newSkills),6,Math.floor((available-wordNew*COST.newWord)/COST.ability));
  const earliest=[['wordReview',dueWords[0]],['abilityReview',dueSkills[0]],['materialReview',dueMaterials[0]]].filter(([,item])=>item).sort((a,b)=>Date.parse(a[1].due)-Date.parse(b[1].due));
  const primary=earliest[0]?.[0]||(wordNew?'newWord':skillNew?'newAbility':'done');
  return {spent,remaining,debt,wordNew,skillNew,primary,
   wordReviewBatch:Math.min(dueWords.length,30,Math.max(1,Math.floor(remaining/COST.wordReview))),
   abilityReviewBatch:Math.min(dueSkills.length,6,Math.max(1,Math.floor(remaining/COST.ability))),
   materialReviewBatch:Math.min(dueMaterials.length,3,Math.max(1,Math.floor(remaining/COST.ability)))};
 }
 // Initial balanced exploration; at least three observed items before prioritizing a skill.
 // First-attempt and latest error evidence are not mixed into an overall proficiency score.
 function orderNewSkills(items,records,limit){
  const groups=SKILLS.map(skill=>{
   const all=items.filter(i=>i.skill===skill),seen=all.filter(i=>records[i.id]);
   const weak=seen.filter(i=>!records[i.id].lastCorrect).length;
   return {skill,items:all.filter(i=>!records[i.id]),extra:seen.length>=3&&weak/seen.length>=.5};
  });
  const result=[];
  while(result.length<limit&&groups.some(g=>g.items.length)){
   for(const g of groups)if(result.length<limit&&g.items.length)result.push(g.items.shift());
   for(const g of groups)if(result.length<limit&&g.extra&&g.items.length)result.push(g.items.shift());
  }
  return result;
 }
 return {budgetMinutes,normalizeEvidence,appendEvidence,delayed,gap,abilityEvent,knownAuditDates,knownAuditDue,evidenceSummary,estimateSpent,plan,orderNewSkills};
});

/* Transparent instructional policy. Observations are not estimates of latent proficiency. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldAdaptive=api;})(typeof window==='undefined'?null:window,function(){
 'use strict';
 const DAY=86400000, kinds=['wordReview','newWord','abilityReview','newAbility','materialReview','diagnostic','repair'], defaults={wordReview:15,newWord:35,abilityReview:40,newAbility:40,materialReview:40,diagnostic:25,repair:20};
 const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
 const sum=xs=>xs.reduce((a,b)=>a+b,0);
 const validTime=n=>Number.isFinite(n)&&n>=2&&n<=180;
 const dayOf=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x));
 function normalize(raw){
  if(!Array.isArray(raw))return [];
  return raw.filter(e=>e&&kinds.includes(e.kind)&&dayOf(e.day)&&validTime(e.seconds)).slice(-4000).map(e=>({kind:e.kind,day:e.day,seconds:e.seconds}));
 }
 function record(history,kind,day,seconds){if(!kinds.includes(kind)||!dayOf(day)||!validTime(seconds))return history;return [...history,{kind,day,seconds:Math.round(seconds)}].slice(-4000);}
 // A shrinkage estimator: robust per-task median, with a default-equivalent prior of 6 samples.
 // Slow/abandoned interactions above 180 seconds are omitted, not treated as actual active study.
 function costs(history){const rows=normalize(history);return Object.fromEntries(kinds.map(k=>{const xs=rows.filter(e=>e.kind===k).slice(-40).map(e=>e.seconds).sort((a,b)=>a-b);const n=xs.length,m=n?(xs[(n-1)>>1]+xs[n>>1])/2:defaults[k];return [k,Math.round(clamp((6*defaults[k]+n*m)/(6+n),5,120))];}));}
 function weeklyMaterial(materials,day){const end=Date.parse(day+'T00:00:00Z');return sum((materials||[]).filter(s=>dayOf(s.day)&&Date.parse(s.day)>=end-6*DAY&&Date.parse(s.day)<=end).map(s=>Number.isFinite(s.minutes)?clamp(s.minutes,0,120)*60:0));}
 // The material reserve is a weekly guardrail, not an empirically optimal allocation.
 // It does not pre-empt reviews on days with no opted-in material target.
 function plan(input,base){
  const c=costs(input.timings),day=input.day,minutes=Number(input.budget)||30;
  const adjustment=sum(normalize(input.timings).filter(e=>e.day===day&&e.kind!=='materialReview').map(e=>e.kind==='repair'?e.seconds:e.seconds-defaults[e.kind]));
  const spent=Math.max(0,(base.spent||0)+adjustment),remaining=Math.max(0,minutes*60-spent);
  const all=[['wordReview',input.dueWords||[]],['abilityReview',input.dueSkills||[]],['materialReview',input.dueMaterials||[]]];
  const debt=sum(all.map(([k,rows])=>rows.length*c[k]));
  const target=clamp(Number(input.materialWeeklyMinutes)||0,0,420)*60;
  const deficit=Math.max(0,target-weeklyMaterial(input.materials,day));
  const materialToday=sum((input.materials||[]).filter(s=>s.day===day).map(s=>Math.max(0,Number(s.minutes)||0)*60));
  // Six-day nominal target from the agreed study cadence; severe review debt reduces the
  // protected block to a recovery floor. A target can be infeasible and is never promised.
  const dayCapacity=minutes*60,nominal=Math.min(dayCapacity*.55,Math.ceil(target/6/60)*60);
  const oldest=Math.min(Infinity,...all.flatMap(([,rows])=>rows.map(x=>Date.parse(x.due)).filter(Number.isFinite)));
  const overdueDays=(Date.parse(day+'T00:00:00Z')-oldest)/DAY;
  const severe=debt>dayCapacity*1.5||(overdueDays>=2&&debt>dayCapacity*.6);
  const recovery=Math.min(nominal,Math.max(300,Math.floor(dayCapacity*.20/60)*60));
  const request=Math.max(0,Math.min(deficit,severe?recovery:nominal)-materialToday);
  const reserve=target&&request>=300&&remaining>=300?Math.min(request,remaining):0;
  const usable=Math.max(0,remaining-reserve);
  // Preserve explicit access to every due item, even beyond the recommendation. Reserve only changes suggested batch.
  const batch=(k,rows,limit)=>rows.length?Math.min(rows.length,limit,Math.max(1,Math.floor(usable/c[k]))):0;
  const wordReviewBatch=batch('wordReview',all[0][1],30),abilityReviewBatch=batch('abilityReview',all[1][1],6),materialReviewBatch=batch('materialReview',all[2][1],3);
  const available=Math.max(0,usable-debt),wordGoal=Math.min(Math.max(0,input.newWords||0),Math.max(0,(input.goal||20)-(input.daily?.new||0)));
  // New specialist work is optional. Give one task to each available stream before using remaining capacity.
  const skillCap=Math.min(6,Math.max(0,input.newSkills||0));
  let wordNew=0,skillNew=0,left=available;
  const canBoth=wordGoal&&skillCap&&left>=c.newWord+c.newAbility;
  if(canBoth){wordNew++;skillNew++;left-=c.newWord+c.newAbility;}
  // Stronger evidence of a bottleneck changes marginal allocation, not the daily review schedule.
  const need=skillNeed(input.events||[]),hasWeak=Object.values(need).some(x=>x.priority==='repair');
  const ratio=hasWeak?.40:.20;
  while(skillNew<skillCap&&left>=c.newAbility&&(skillNew*c.newAbility<available*ratio||!wordGoal)){skillNew++;left-=c.newAbility;}
  while(wordNew<wordGoal&&left>=c.newWord){wordNew++;left-=c.newWord;}
  while(skillNew<skillCap&&left>=c.newAbility&&wordNew>=wordGoal){skillNew++;left-=c.newAbility;}
  const earliest=all.flatMap(([k,rows])=>rows.map(item=>({k,due:Date.parse(item.due)}))).sort((a,b)=>a.due-b.due)[0];
  // Protect input after the planned review share has been consumed, even if debt is still large.
  const materialFirst=reserve>0&&remaining<=reserve+Math.min(120,c.wordReview*2);
  const primary=materialFirst?'materialInput':earliest?.k||(reserve&&(!wordNew&&!skillNew)?'materialInput':wordNew?'newWord':skillNew?'newAbility':reserve?'materialInput':'done');
  return {...base,costs:c,spent,remaining,debt,wordNew,skillNew,wordReviewBatch,abilityReviewBatch,materialReviewBatch,primary,reserve,materialDeficit:deficit,reason:materialFirst?'已接近保留的输入时间，建议切换到材料学习。':severe?'积压严重：暂停新增知识，将输入时间缩至维持性下限。':debt>usable?'到期任务超过建议容量；暂停增加新任务，保留材料时间。':hasWeak?'独立延迟证据显示薄弱项，增加针对性练习。':'先复习，再按剩余时间安排新知识。'};
 }
 // Count each item at most once per evidence stream; take recent independent delayed attempts.
 // Small samples are explicitly uncertain. No inference from immediate feedback or from other skills.
 function skillNeed(events){const result={};for(const skill of ['context','collocation','spelling']){
  const latest=new Map();for(const e of events){if(e.kind==='ability'&&e.skill===skill&&e.delayed===true&&e.first!==true&&typeof e.correct==='boolean'){const old=latest.get(e.id);if(!old||Date.parse(e.at)>=Date.parse(old.at))latest.set(e.id,e);}}
  const rows=[...latest.values()].sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)).slice(0,12),errors=rows.filter(e=>!e.correct).length;
  const risk=(errors+2)/(rows.length+4);result[skill]={n:rows.length,errors,risk,priority:rows.length>=4&&errors>=3&&risk>=.55?'repair':rows.length>=4&&risk<=.3?'maintain':'explore'};
 }return result;}
 function orderSkills(items,records,events,limit){const profile=skillNeed(events),groups=Object.keys(profile).map(skill=>({skill,items:items.filter(i=>i.skill===skill&&!records[i.id]),served:0}));const out=[];
  // Round one explores each skill; later rounds weight corroborated weakness, without starving other groups.
  for(const g of groups)if(g.items.length&&out.length<limit){out.push(g.items.shift());g.served++;}
  while(out.length<limit&&groups.some(g=>g.items.length)){const g=groups.filter(g=>g.items.length).sort((a,b)=>(a.served/(profile[a.skill].priority==='repair'?2:1))-(b.served/(profile[b.skill].priority==='repair'?2:1))||profile[b.skill].risk-profile[a.skill].risk)[0];out.push(g.items.shift());g.served++;}return out;
 }
 // Evidence-based route for the *next* encounter, not a diagnosis of an unobserved error cause.
 function instruction({id,events=[],review=false,diagnostic,hasExample=false,hasExtra=false}){
  const history=events.filter(e=>e.kind==='word'&&e.id===id&&e.delayed&&!e.assisted).slice(-4);
  const failures=history.filter(e=>e.result==='again').length;
  if(review&&failures>=2)return {strategy:'repair',reason:'最近独立延迟提取多次失败',guide:hasExtra?'先对照已知义项与漏掉的义项；选择一个能区分它们的线索，再遮住解释提取。':hasExample?'换一个能表达核心含义的短语或例句；理解后遮住提示，再提取。':'换用一个简短、可理解的词形或意义线索，再遮住提示提取。'};
  if(!review&&diagnostic==='unknown')return {strategy:'encode',reason:'已自评不认识',guide:'先直接核对简明释义，建立词形和含义联系，再遮住答案。'};
  if(!review&&diagnostic==='partial'&&hasExtra)return {strategy:'contrast',reason:'已有部分义项知识',guide:'只补充原来不会的义项，比较使用场合，再独立提取。'};
  return {strategy:'probe',reason:review?'先观察独立记忆保持':'先确认已有知识，避免重复学习',guide:'先独立回忆；不会时选择先学习或纠错。'};
 }
 // Choose a material route from actual first-pass comprehension and assistance, not assumed coverage.
 function portfolio(materials,day,focus,weeklyMinutes){
  const target=clamp(Number(weeklyMinutes)||0,0,420),end=Date.parse(day+'T00:00:00Z');
  const actual={reading:0,listening:0,expression:0};
  for(const s of materials||[])if(Object.hasOwn(actual,s.mode)&&dayOf(s.day)&&Date.parse(s.day)>=end-6*DAY&&Date.parse(s.day)<=end&&Number.isFinite(s.minutes))actual[s.mode]+=clamp(s.minutes,0,120);
  const ratios=focus==='cet6'?[.40,.40,.20]:focus==='exam1'?[.75,0,.25]:[.50,.30,.20];
  const modes=Object.keys(actual).map((mode,i)=>({mode,actual:actual[mode],target:Math.round(target*ratios[i]),deficit:Math.max(0,Math.round(target*ratios[i])-actual[mode])}));
  return {modes,next:modes.sort((a,b)=>b.deficit-a.deficit)[0].mode};
 }
 function materialRoute({mode='reading',comprehension,blocks,history=[]}){
  if(!['smooth','partial','blocked'].includes(comprehension)||!Number.isInteger(blocks)||blocks<0||blocks>8)throw Error('需要先记录首次理解及障碍数');
  const similar=history.filter(s=>s.mode===mode&&s.observation?.comprehension).slice(-3),repeat=similar.length>=2&&similar.filter(s=>s.observation.comprehension==='blocked').length>=2;
  if(comprehension==='smooth'&&blocks<=1)return {route:'fluency',maxFollowups:0,guide:'继续完整理解；不要逐词拆解。结束后概括原意，下一篇可适度增加难度。'};
  if(comprehension==='blocked'||blocks>=5)return {route:'repair',maxFollowups:2,guide:repeat?'近期同类材料反复卡住：下一份选择更短、更熟悉的材料；本次先修复一个主导障碍。':'分段修复最影响理解的障碍，返回原任务，不要求背完所有生词。'};
  return {route:'acquisition',maxFollowups:3,guide:'挑选高价值且可复用的词义或词块；撤除提示后提取，再返回原材料。'};
 }
 // Conservative canonical identity: only exact same target, explanation and kind. No semantic guessing.
 function identity(o){const norm=s=>String(s||'').normalize('NFKC').trim().replace(/\s+/g,' ');return JSON.stringify([o.kind,norm(o.word),norm(o.cue),norm(o.note)]);}
 function deduplicate(history,session){const existing=new Map();for(const s of history)for(const o of s.obstacles||[])if(o.followup&&o.memory)existing.set(identity(o),o.id);
  return {...session,obstacles:session.obstacles.map(o=>{const key=identity(o),same=o.followup&&existing.get(key);return same?{...o,followup:false,memory:null,linkedTo:same}:o;})};
 }
 return {normalize,record,costs,plan,skillNeed,orderSkills,instruction,materialRoute,identity,deduplicate,weeklyMaterial,portfolio};
});

/* A short vocabulary lesson. The caller owns persistent memory and the scheduler. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldLesson=api;})(typeof window==='undefined'?null:window,function(){
 'use strict';
 // New use targets have a separate record; never infer their mastery from a word rating.
 // At most one new target for the same word in a rolling 24 h; existing due reviews are unaffected.
 function selectSkills({bank,records,progress,known=()=>false,diagnostic=()=>null,priority=()=>0,now=new Date()}){
  const at=now.getTime(),counts=new Map(),recent=new Set();
  for(const item of bank){const r=records[item.id];if(!r)continue;counts.set(item.word,(counts.get(item.word)||0)+1);const t=Date.parse(r.memory?.lastReviewed||r.lastReviewed);if(Number.isFinite(t)&&at-t<86400000)recent.add(item.word);}
  const due=bank.filter(i=>records[i.id]&&Date.parse(records[i.id].memory?.due||records[i.id].due)<=at).map(i=>({...i,due:records[i.id].memory?.due||records[i.id].due}));
  const fresh=bank.filter(i=>!records[i.id]&&!recent.has(i.word)&&(known(i.word)||progress(i.word))&&progress(i.word)?.lastRating!=='again');
  const gap=i=>Number(diagnostic(i.word)==='partial')*2+Number(progress(i.word)?.lastRating==='hard');
  fresh.sort((a,b)=>gap(b)-gap(a)||(counts.get(a.word)||0)-(counts.get(b.word)||0)||Number(a.skill==='spelling')-Number(b.skill==='spelling')||priority(a.word)-priority(b.word)||a.id.localeCompare(b.id));
  return [...due,...fresh.map(i=>({...i,eligible:true}))];
 }
 function plan({due=[],fresh=[],skills=[],goal=20,learned=0,remaining=1800,costs={wordReview:15,newWord:35,abilityReview:40},size=8,newUnitLimit=Infinity,strictBudget=false,reviewOrder}){
  const limit=Math.max(1,Math.min(12,Math.floor(size)||8)),out=[];
  const sorted=due.slice().sort((a,b)=>Date.parse(a.due)-Date.parse(b.due));
  const backlog=sorted.length*costs.wordReview+skills.filter(s=>s.due).length*costs.abilityReview;
  const seen=new Set();let left=Math.max(0,remaining),newCount=0;
  const add=(task,cost)=>{if(out.length>=limit||seen.has(task.id))return false;seen.add(task.id);out.push(task);left-=cost;return true;};
  // Oldest due items across word and skill directions; a budget never erases due work.
  const reviews=[...sorted.map(w=>({id:'word:'+w.word,kind:'word',word:w.word,review:true,due:w.due,cost:costs.wordReview,priority:w.priority?.rank})),...skills.filter(s=>s.due).map(s=>({id:'skill:'+s.id,kind:'skill',word:s.word,skillId:s.id,review:true,due:s.due,cost:costs.abilityReview,priority:s.priority?.rank}))]
   .sort(reviewOrder||((a,b)=>Date.parse(a.due)-Date.parse(b.due)));
  for(const r of reviews){if((strictBudget||out.length)&&left<r.cost)continue;if(!add(r,r.cost))continue;if(out.length>=limit)break;}
  // Only introduce new work if all current debt fits and the daily new-word quota permits it.
  if(backlog<=remaining&&reviews.length<=out.length){
   // Reserve one slot and its time for a new use target, when eligible. New words cannot starve it.
   const skillCost=costs.newAbility||costs.abilityReview,selected=[],used=new Set();
   for(const s of skills){if(s.due||!s.eligible||used.has(s.word)||seen.has('skill:'+s.id))continue;if(selected.length>=Math.min(3,newUnitLimit)||selected.length>=limit-out.length||left<skillCost*(selected.length+1))break;selected.push(s);used.add(s.word);}
   // Reserve objective practice before further introductions; the debt rule remains unchanged.
   for(const w of fresh){if(newCount>=Math.min(4,Math.max(0,goal-learned),Math.max(0,newUnitLimit-selected.length))||left<costs.newWord+selected.length*skillCost||out.length>=limit-selected.length)break;if(add({id:'word:'+w.word,kind:'word',word:w.word,review:false},costs.newWord))newCount++;}
   for(const skill of selected)add({id:'skill:'+skill.id,kind:'skill',word:skill.word,skillId:skill.id},skillCost);
  }
  return {tasks:out,newCount,reviewCount:out.filter(t=>t.review||t.due).length,backlog,seconds:Math.max(0,remaining-left)};
 }
 function create(tasks){return {tasks:tasks.map(t=>({...t})),index:0,phase:'probe',rated:0,newCount:0,repairs:0,firstCorrect:0,wordReviews:0,skillAttempts:0,skillCorrect:0};}
 function current(s){return s.tasks[s.index]||null;}
 function advance(s){return {...s,index:s.index+1,phase:'probe'};}
 function reveal(s){return current(s)&&s.phase==='probe'?{...s,phase:'answer'}:current(s)?.repair&&s.phase==='retry'?{...s,phase:'repairJudge'}:s;}
 function hide(s){return current(s)?.repair&&s.phase==='answer'?{...s,phase:'retry'}:s;}
 function rating(s,value){const t=current(s);if(!t||!['good','hard','again'].includes(value)||t.kind!=='word'||(t.repair?s.phase!=='repairJudge':s.phase!=='answer'))return null;
  if(t.repair)return {next:advance({...s,repairs:s.repairs+Number(value!=='again')}),event:null};
  const tasks=value==='again'?[...s.tasks,{...t,id:t.id+':repair',repair:true}]:s.tasks;
  return {next:advance({...s,tasks,rated:s.rated+1,newCount:s.newCount+Number(!t.review),wordReviews:s.wordReviews+Number(!!t.review),firstCorrect:s.firstCorrect+Number(value==='good')}),event:{kind:'word',word:t.word,rating:value}};
 }
 function answerSkill(s,response,check){const t=current(s);if(!t||t.kind!=='skill'||s.phase!=='probe')return null;return {next:{...s,phase:'skillFeedback',rated:s.rated+1,skillAttempts:s.skillAttempts+1,skillCorrect:s.skillCorrect+Number(check)},event:{kind:'skill',skillId:t.skillId,response,correct:check}};}
 return {selectSkills,plan,create,current,advance,reveal,hide,rating,answerSkill};
});

/* Exam evidence and personal new-word ordering. No changes to due review dates. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldExamPriority=api;})(typeof window==='undefined'?null:window,function(){
 'use strict';
 const tiers={P0:0,P1:1,P2:2,P3:3}, labels={P0:'核心',P1:'重点',P2:'基础',P3:'补充'};
 const rank=w=>Number.isInteger(w.priority?.rank)&&w.priority.rank>0?w.priority.rank:Infinity;
 function evidence(w,row){const r=row?.(w);if(!Array.isArray(r)||r[0]!==w.word||!r.slice(1,4).every(n=>Number.isInteger(n)&&n>=0)||r[3]>16)return null;
  if(r[4]!==null&&(!Number.isInteger(r[4])||r[4]<1))return null;
  return {exact:r[1],inferred:r[2],years:r[3],rank:r[4],total:r[1]+r[2]};}
 function info(w,row){const e=evidence(w,row);return {tier:labels[w.priority?.level]||'未分级',level:w.priority?.level||'',importance:Number.isFinite(rank(w))?rank(w):null,exam:e,sourceRank:w.priority?.frequencyRank??null,sourceCount:w.frequency??w.priority?.mixedFreq??null};}
 // Keep V2 tier boundaries. Within a tier blend its original rank with independent exam evidence.
 // Missing evidence is neutral (baseline score); a measured zero is not treated as missing.
 function score(w,row,total=5530){const base=Math.min(1,rank(w)/total),e=evidence(w,row);if(!e)return base;
  const exam=e.rank===null?1:Math.min(1,e.rank/total);
  const persistence=1-e.years/16;
  return .65*base+.35*(.7*exam+.3*persistence);
 }
 function order(words,row,{mode='personal',weak=()=>0,total=5530}={}){
  const data=words.map(w=>({w,e:evidence(w,row),score:score(w,row,total),weak:Math.max(0,Math.min(2,Number(weak(w))||0))}));
  const cmp=(a,b)=>{if(mode==='frequency')return (a.e?.rank??Infinity)-(b.e?.rank??Infinity)||rank(a.w)-rank(b.w);
   if(mode==='importance')return rank(a.w)-rank(b.w);
   return (tiers[a.w.priority?.level]??4)-(tiers[b.w.priority?.level]??4)|| (a.score-(mode==='personal'?.08*a.weak:0))-(b.score-(mode==='personal'?.08*b.weak:0))||rank(a.w)-rank(b.w);};
  return data.sort((a,b)=>cmp(a,b)||a.w.word.localeCompare(b.w.word,'en')).map(x=>x.w);
 }
 function summary(w,row){const i=info(w,row);return i.exam?i.exam.rank===null?'统计正文未检出':`${i.exam.total} 次 · ${i.exam.years}/16 年`:'暂无英语一统计';}
 return {info,score,order,summary};
});

/* @include app/js/word-context.js */
/* @include app/js/exam-word-sources.js */
/* @data data/exam-word-sources.json */
/* @data data/exam-papers.json */
window.WordWorldExamLibrary=WordWorldExamWords.createLibrary(WordWorldExamPapers,WordWorldExamWordSources);
/* @include app/js/study-vocabulary.js */
/* @data data/exam-usage.json */
/* @data data/reading-phrases.json */
/* @include app/js/guided-reading.js */

(function(){'use strict';
 const L=window.WordWorldLesson;
 const exam=window.WordWorldExamLibrary, vocab=window.WordWorldStudyVocabulary;
 const element=(tag,text,className)=>{
  const node=document.createElement(tag);
  node.textContent=text||'';
  if(className)node.className=className;
  return node;
 };
 function audio(container,content){
  const controls=window.WordWorldPronunciation?.controls(content);
  if(controls)container.append(controls);
 }
 const sentence=window.WordWorldReading.excerpt;
 function contextButton(label,handler){
  const button=element('button',label,'wl-context-button');
  button.type='button';
  button.onclick=handler;
  return button;
 }
 function mount(api){const $=id=>document.getElementById(id);let session=null,q=null,answeredQuestion=null,started=0,feedback='',feedbackCorrect=false,chosenResponse=null,returnFocus=null,allowNext=false;
 let active=null,moving=false;
 const visible=(id,show)=>{$(id).hidden=!show};const txt=(id,value)=>{$(id).textContent=value||''};
 const wordAudio=element('div'),exampleAudio=element('div'),previewPanel=element('section','','wl-context');
 const alternatePanel=element('div');
 const bookmark=contextButton('收藏',null);
 bookmark.id='wl-bookmark';
 $('wl-count').after(bookmark);
 const review=element('section');
 review.id='wl-word-review';
 review.hidden=true;
 $('wl-result-note').after(review);

 const meaningHead=element('div','','wl-meaning-head');
 const meaningLabel=element('span');
 const cover=contextButton('看词想义',()=>{
  if(moving||covered||!session||session.phase!=='answer')return;
  covered=true;
  render();
  $('wl-shell').scrollTop=0;
  $('wl-reveal').focus({preventScroll:true});
 });
 cover.id='wl-cover';
 const reverse=contextButton('看义想词',()=>{
  if(moving||covered||!session||session.phase!=='answer'||!reversePrompt)return;
  covered='expression';
  render();
  $('wl-shell').scrollTop=0;
  mirror.focus({preventScroll:true});
 });
 reverse.id='wl-reverse';
 const directions=element('div','','wl-directions');
 directions.append(cover,reverse);
 meaningHead.append(meaningLabel,directions);
 $('wl-meaning').before(meaningHead);
 const mirror=element('section');
 mirror.id='wl-reverse-prompt';
 mirror.tabIndex=-1;
 mirror.hidden=true;
 $('wl-explanation').before(mirror);
 const comparison=element('div','','wl-compare');
 $('wl-more').append(comparison);
 let covered=false,reversePrompt=null;

 function reverseCard(){
  const {gloss,phrase,context}=reversePrompt;
  txt('wl-mode',phrase?'回想搭配':'回想单词');
  txt('wl-prompt','在心里说出刚才的英文，再和原句对照。');
  mirror.replaceChildren(element('strong',gloss));
  if(context){
   const sentence=element('p','','wl-context-text');
   sentence.lang='en';
   sentence.hidden=true;
   const gap=element('span','　','wl-hidden-term');
   gap.setAttribute('role','img');
   gap.setAttribute('aria-label','covered phrase');
   sentence.append(context.before,gap,context.after);
   const help=contextButton('看原句线索',()=>{
    sentence.hidden=!sentence.hidden;
    help.setAttribute('aria-expanded',String(!sentence.hidden));
    help.textContent=sentence.hidden?'看原句线索':'收起线索';
    if(!sentence.hidden)enter(sentence);
   });
   help.id='wl-reverse-help';
   help.setAttribute('aria-expanded','false');
   mirror.append(help,sentence);
  }
  mirror.append(element('small',session.recap?'回想不计分。':'回想不计分，按第一次的印象自评。'));
  mirror.hidden=false;
  txt('wl-reveal',phrase?'核对搭配':'核对单词');
  visible('wl-reveal',true);
  enter(mirror);
 }

 function uncover(){
  covered=false;
  render();
  $('wl-shell').scrollTop=0;
  $('wl-meaning').focus({preventScroll:true});
 }
 function savedOffset(task,refs,fallback){
  if(!task.seenCue)return fallback;
  const i=refs.findIndex(ref=>vocab.cueKey(ref)===task.seenCue);
  if(i<0)return fallback;
  return refs.findIndex((_,n)=>exampleIndex(task,n,refs.length)===i);
 }
 function meaningFor(task,entry,refs,index,display){
  const w=api.word(task.word);
  meaningLabel.textContent=entry?'本句词义 · '+entry.pos:'常见义';
  txt('wl-meaning',entry?.sense||w.meaning);
  const secondary=[entry&&entry.sense!==w.meaning?w.meaning:'',w.extraMeaning].filter(Boolean);
  txt('wl-extra',secondary.join('；'));
  comparison.replaceChildren();
  const used=new Set(entry?[entry.pos+entry.meaning]:[]);
  const contrasts=[];
  refs.forEach((ref,n)=>{
   const actual=exampleIndex(task,n,refs.length);
   if(n===index)return;
   const other=WordWorldReading.usage(task.word,refs[actual],exam.context(task.word,actual,task.examGroup));
   if(!other||used.has(other.pos+other.meaning))return;
   used.add(other.pos+other.meaning);
   contrasts.push({n,other});
  });
  // Prefer a change of word class. Unverified meanings never stand in for a passage annotation.
  if(entry){
   const order=other=>other.pos!==entry.pos?0:other.sense!==entry.sense?1:2;
   contrasts.sort((a,b)=>order(a.other)-order(b.other));
  }
  for(const {other,n} of contrasts.slice(0,2)){
   const button=contextButton('',()=>{
    display(n-index);
    $('wl-meaning').focus({preventScroll:true});
    meaningHead.scrollIntoView({block:'start'});
   });
   const phrase=element('strong',other.chunk);
   phrase.lang='en';
   button.append(phrase,element('span',other.pos+' '+other.sense));
   comparison.append(button);
  }
  $('wl-more').querySelector('summary').textContent=contrasts.length?'对照其他用法':'更多义项';
  $('wl-more').open=false;
  visible('wl-more',secondary.length||contrasts.length);
 }

 function exampleIndex(task,i,count){
  const order=task.exampleOrder;
  return Array.isArray(order)&&order.length===count&&new Set(order).size===count&&
   order.every(n=>Number.isInteger(n)&&n>=0&&n<count)?order[i]:i;
 }
 function showExamples(task,example,voice,nav,offset,recapMeaning,wordVoice=wordAudio){
  example.onpointerdown=example.onpointermove=example.onpointerup=example.onpointercancel=null;
  example.style.removeProperty('translate');
  const refs=exam.references(task.word,task.examGroup),count=refs.length;
  if(!count)return;
  let index=offset%count;
  const position=element('span');
  position.setAttribute('role','status');
  function display(step){
   if(step)window.WordWorldPronunciation?.stop();
   index=(index+step+count)%count;
   if(example===$('wl-example'))selectedExample=index;
   const actual=exampleIndex(task,index,count);
   const cue=exam.context(task.word,actual,task.examGroup);
   sentence(example,cue);
   example.hidden=false;
   const around=exam.surroundings(task.word,actual,task.examGroup);
   voice.className='wl-example-tools';
   voice.replaceChildren();
   const anchor=example.textContent;
   if(example===$('wl-example'))api.bookmark(bookmark,{term:task.word,excerpt:anchor});
   if(around){
    const more=contextButton('展开上下文',()=>{
     const expand=more.getAttribute('aria-expanded')!=='true';
     window.WordWorldPronunciation?.stop();
     sentence(example,cue,expand?around:null);
     more.setAttribute('aria-expanded',String(expand));
     more.textContent=expand?'收起上下文':'展开上下文';
     example.scrollIntoView({block:'start'});
    });
    more.classList.add('wl-expand');
    more.setAttribute('aria-expanded','false');
    voice.append(more);
   }
   audio(voice,{example:anchor});
   const entry=WordWorldReading.usage(task.word,refs[actual],cue);
   if(example===$('wl-example')&&!directions.hidden){
    const forms=refs.map((_,i)=>exam.context(task.word,i,task.examGroup)?.target);
    reversePrompt=vocab.reverseCue(api.word(task.word),cue,entry||WordWorldReading.phrase(task.word,cue),forms);
    reverse.hidden=!reversePrompt;
    reverse.textContent=reversePrompt?.phrase?'看义想搭配':'看义想词';
   }
   if(wordVoice.querySelector('.ww-voice-role')){
    wordVoice.replaceChildren();
    audio(wordVoice,{word:task.word,cueKey:WordWorldStudyVocabulary.cueKey(refs[actual]),pos:entry?.pos,sense:entry?.sense});
   }
   if(example===$('wl-example'))meaningFor(task,entry,refs,index,display);
   if(recapMeaning)recapMeaning.textContent=entry?entry.pos+' '+entry.sense:'常见义 · '+api.word(task.word).meaning;
   const note=WordWorldReading.phraseNote(task.word,cue,entry);
   if(note)voice.append(note);
   voice.hidden=!voice.childElementCount;
   position.textContent=(index+1)+' / '+count;
   if(step){
    example.scrollIntoView({block:'nearest'});
    enter(example,step>0?18:-18,0);
   }
  }
  display(0);
  if(count>1){
   let start=null;
   // Let the OS own both screen edges, and keep vertical scroll and text selection native.
   example.onpointerdown=e=>{
    if(!e.isPrimary||e.pointerType!=='touch'||e.clientX<32||innerWidth-e.clientX<32)return;
    start={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,offset:0};
   };
   function release(){
    if(!start)return;
    const offset=start.offset;
    start=null;
    example.style.removeProperty('translate');
    if(offset&&!reduceMotion.matches&&example.animate){
     example.animate([{translate:offset+'px'},{translate:'0px'}],{duration:150,easing:'ease-out'});
    }
   }
   example.onpointercancel=release;
   example.onpointermove=e=>{
    if(start?.id!==e.pointerId||reduceMotion.matches)return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;
    if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)||window.getSelection()?.toString())return release();
    if(Math.abs(dx)<8||Math.abs(dx)<2*Math.abs(dy))return;
    start.offset=26*Math.tanh(dx/95);
    example.style.translate=start.offset+'px';
   };
   example.onpointerup=e=>{
    if(start?.id!==e.pointerId)return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;
    if(e.timeStamp-start.time>550||Math.abs(dx)<=55||Math.abs(dx)<=2*Math.abs(dy)||window.getSelection()?.toString())return release();
    start=null;
    example.style.removeProperty('translate');
    display(dx<0?1:-1);
   };
   nav.className='wl-examples';
   nav.replaceChildren(contextButton('上一句',()=>display(-1)),position,contextButton('下一句',()=>display(1)));
   nav.hidden=false;
  }
 }

 function wordReview(){
  review.replaceChildren();
  const ratings=active.wordRatings||{};
  const words=session.tasks.filter(t=>t.kind==='word'&&!t.repair&&ratings[t.id]&&api.word(t.word));
  if(!words.length)return;
  const labels={again:'没想起',hard:'费力想起',good:'清楚想起'};
  const priority={again:0,hard:1,good:2};
  const level=t=>ratings[t.id]==='good'?3:priority[ratings[t.id+':repair']||ratings[t.id]];
  words.sort((a,b)=>level(a)-level(b)||priority[ratings[a.id]]-priority[ratings[b.id]]);
  const weak=words.filter(t=>ratings[t.id]!=='good').length;
  review.hidden=false;
  review.append(element('h3',weak?'重点回看 · '+weak+' 个词':'回看本组单词'),
   element('p','展开查看释义和用法，回看不计分。'));
  for(const task of words){
   const word=api.word(task.word),initial=ratings[task.id],retry=ratings[task.id+':repair'];
   const item=element('details'),toggle=element('summary');
   const term=element('b',word.word);
   term.lang='en';
   toggle.append(term,element('span',retry?'纠错后'+labels[retry]:labels[initial]));
   item.dataset.rating=retry||initial;
   item.append(toggle);
   item.ontoggle=()=>{
    window.WordWorldPronunciation?.stop();
    if(!item.open)return;
    for(const other of review.querySelectorAll('details[open]'))if(other!==item)other.open=false;
    if(item.childElementCount>1)return;
    const panel=element('div','','wl-review-body');
    const due=api.nextReview?.([task]);
    if(retry)panel.append(element('small','首次'+labels[initial]+' · 即时纠错'+labels[retry]));
    if(word.phonetic)panel.append(element('p',word.phonetic));
    const meaning=element('p',word.meaning);
    panel.append(meaning);
    const pronunciation=element('div');
    audio(pronunciation,{word:word.word});
    panel.append(pronunciation);
    const example=element('p','','wl-context-text'),voice=element('div'),nav=element('div');
    example.hidden=true;
    const refs=exam.references(word.word,task.examGroup);
    showExamples(task,example,voice,nav,savedOffset(task,refs,api.attempts(word.word)),meaning,pronunciation);
    panel.append(example,voice,nav);
    if(due)panel.append(element('small','下次复习 · '+due));
    item.append(panel);
    toggle.scrollIntoView({block:'nearest'});
   };
   review.append(item);
  }
 }

 $('wl-speak').after(wordAudio);
 $('wl-explanation').before(previewPanel);
 $('wl-example').after(exampleAudio,alternatePanel);
 $('wl-meaning').tabIndex=-1;
 $('wl-word').tabIndex=-1;
 const localStatus=element('p','','wl-local-status');
 localStatus.setAttribute('role','status');
 const retry=contextButton('重试保存',()=>{});
 const skip=contextButton('继续下一项',()=>transition(L.advance(session),active.applied.includes(L.current(session).id)?undefined:{kind:'skip'}));
 let needsRefresh=false;
 function offerNext(){
  const next=needsRefresh?null:api.nextLesson?.();
  $('wl-another').hidden=!next;
  if(next)$('wl-another').textContent='下一组 · '+next.tasks.length+' 项';
 }
 const transfer=contextButton('练一题新语境（可选）',()=>api.openContext?.(recheck=>{
  transfer.hidden=recheck||!api.nextContext?.();
  if(recheck){
   localStatus.textContent='请刷新以核对最新学习记录。';
   needsRefresh=true;
   $('wl-next').textContent='刷新记录';
  }
  offerNext();
  const target=transfer.hidden?$('wl-result').querySelector('h2'):transfer;
  target.focus();
 }));
 transfer.id='wl-transfer';
 retry.hidden=skip.hidden=transfer.hidden=true;
 $('wl-next').before(localStatus,retry,skip,transfer);
 let currentTask=null,shownContext=false,selectedExample=null;
 async function transition(next,event,focus){
  if(!active||moving)return false;
  const before=session;
  moving=true;
  localStatus.textContent='';
  retry.hidden=true;
  $('wl-shell').setAttribute('aria-busy','true');
  try{
   active=await api.commit(before,next,event);
   if(next){
    session=active.lesson;
    if(session.phase==='probe')started=Date.now();
    render();
    if(!L.current(session))return true;
    if(focus)$(focus).focus({preventScroll:true});
    else {$('wl-shell').scrollTop=0;$('wl-word').textContent?$('wl-word').focus({preventScroll:true}):$('wl-next').focus({preventScroll:true});}
   }
   return true;
  }catch(error){
   localStatus.textContent=error.code==='STALE'?'另一页面已更新记录。请刷新后重新打开学习组。':
    error.code==='NO_LOCK'?error.message:'未能保存本题。请检查设备空间，再重试。';
   if(error.code!=='STALE'&&error.code!=='NO_LOCK'){
    retry.hidden=false;
    retry.onclick=()=>transition(next,event,focus);
    retry.focus();
   }
   return false;
  }finally{
   moving=false;
   $('wl-shell').removeAttribute('aria-busy');
  }
 }
 const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
 function enter(node,dx=0,dy=8,duration=220){
  if(!node||node.hidden||reduceMotion.matches||!node.animate)return;
  node.animate([
   {transform:'translate('+dx+'px,'+dy+'px)',opacity:.18},
   {transform:'translate(0,0)',opacity:1}
  ],{duration,easing:'cubic-bezier(.2,.78,.24,1)'});
 }
 function render(){
  const shell=$('wl-shell'),item=L.current(session);
  const same=item&&item.id===currentTask?.id&&item.word===currentTask?.word;
  const revealing=same&&session.phase==='answer'&&!covered&&$('wl-explanation').hidden;
  const previous=previewPanel.querySelector('.wl-context-text');
  const from=revealing&&previous&&!reduceMotion.matches?previous.getBoundingClientRect().top:null;
  const recall=revealing&&shell.dataset.flow==='recall'&&!reduceMotion.matches;
  const anchor=recall?$('wl-word').getBoundingClientRect().top:null;
  shell.dataset.flow=session.recap?'recap':item?.review||item?.repair?'recall':'study';
  draw();
  const term=$('wl-word');
  const letters=term.textContent.length;
  term.dataset.size=letters>15?'extra':letters>11?'long':'normal';
  if(!same){
   enter(term.closest('.wl-main'),item?14:0,item?0:12,250);
  }else if(revealing){
   if(recall&&term.animate){
    const top=anchor-term.getBoundingClientRect().top;
    if(top>1&&top<innerHeight/2){
     for(const el of [term,wordAudio.parentElement,$('wl-mode'),$('wl-prompt')]){
      el.animate([{transform:'translateY('+top+'px)'},{transform:'translateY(0)'}],{duration:240,easing:'cubic-bezier(.2,.78,.24,1)'});
     }
    }
   }
   enter($('wl-meaning'));
   enter(meaningHead);
   const example=$('wl-example');
   if(from!==null&&!example.hidden&&previous.textContent===example.textContent){
    const shift=from-example.getBoundingClientRect().top;
    if(Math.abs(shift)<innerHeight/2)enter(example,0,shift,260);
   }
   enter($('wl-ratings'),0,8);
  }else if(covered||session.phase==='retry')enter($('wl-reveal'));
 }
 function draw(){const t=L.current(session);q=null;const finished=!t;const percent=finished?100:Math.floor(session.index/session.tasks.length*100);$('wl-bar').style.width=percent+'%';$('wl-bar').parentElement.setAttribute('aria-valuenow',String(percent));$('wl-shell').dataset.phase=finished?'complete':session.phase;$('wl-shell').dataset.kind=t?.kind||'complete';txt('wl-count',finished?'完成':`${session.index+1}/${session.tasks.length}`);for(const id of ['wl-explanation','wl-ratings','wl-next','wl-form','wl-reveal','wl-speak','wl-examline','wl-evidence','wl-sense','wl-result','wl-another','fc-lesson-highlight','wl-skip-skill','wl-sentence-breakdown','wl-user-response'])visible(id,false);$('wl-options').replaceChildren();$('wl-contrast').open=false;txt('wl-feedback','');txt('wl-phonetic','');txt('wl-word','');txt('wl-prompt','');$('wl-word').classList.remove('wl-sentence');delete $('wl-feedback').dataset.correct;
  bookmark.hidden=skip.hidden=transfer.hidden=review.hidden=true;
  mirror.hidden=true;
  mirror.replaceChildren();
  directions.hidden=true;
  const feedbackNode=$('wl-feedback');
  if(session.phase==='graded')$('wl-next').before(feedbackNode);
  else if(feedbackNode.parentElement!==$('wl-user-response').parentElement)$('wl-user-response').after(feedbackNode);
  if(active&&t){
   const count=session.tasks.filter(item=>!item.repair).length;
   txt('wl-count',t.repair?'即时纠错':`${session.index+1}/${count}`);
   $('wl-bar').parentElement.setAttribute('aria-valuetext',t.repair?'即时纠错':'第 '+(session.index+1)+' 项，共 '+count+' 项');
  }else $('wl-bar').parentElement.removeAttribute('aria-valuetext');
  window.WordWorldPronunciation?.stop();
  for(const panel of [wordAudio,exampleAudio,previewPanel,alternatePanel]){
   panel.replaceChildren();
   panel.hidden=true;
  }
  if(currentTask!==t){
   covered=false;
   currentTask=t;
   shownContext=false;
   selectedExample=null;
  }
  $('wl-result').querySelector('.wl-result-stats').hidden=!!session.recap;
  $('wl-result').querySelector('h2').textContent=session.recap?session.recap.label+(session.recap.noun||'新词')+'已回看':'本组完成';
  if(finished&&session.recap){
   txt('wl-mode','回看完成');
   visible('wl-result',true);
   visible('wl-match-feedback',false);
   txt('wl-result-note','已回看 '+session.tasks.length+' 个'+(session.recap.noun||'新词')+'，不改变复习时间。');
   $('wl-next').textContent='完成并返回';
   visible('wl-next',true);
   return;
  }
  if(finished&&active){
   txt('wl-mode','学习小结');
   visible('wl-result',true);
   visible('wl-match-feedback',false);
   $('wl-result').querySelector('.wl-result-stats').hidden=true;
   const result=active.results;
   const heading=$('wl-result').querySelector('h2');
   heading.textContent='本组已记录 '+result.independent+' 项';
   heading.tabIndex=-1;
   $('wl-shell').scrollTop=0;
   heading.focus({preventScroll:true});
   const note=$('wl-result-note'),summary=active.summaryV1;
   note.replaceChildren();
   function row(label,value){
    const line=element('span'),title=element('strong',label);
    title.setAttribute('role','heading');
    title.setAttribute('aria-level','3');
    line.append(title,value);
    note.append(line);
   }
   function recallText(counts,empty){
    return [['清楚想起',counts.clear],['费力想起',counts.effortful],['没想起',counts.missed]]
     .filter(([,n])=>n).map(([label,n])=>label+' '+n+' 项').join('，')||empty;
   }
   if(summary&&!result.delayed&&!result.corrections){
    const fresh=session.tasks.filter(task=>!task.review&&!task.repair&&task.kind==='word'&&active.wordRatings?.[task.id]);
    if(fresh.length===result.independent&&fresh.length)heading.textContent='新学了 '+fresh.length+' 个词';
    row('学习进度',result.independent?'已保存学习记录，后续复习时再看记忆效果。':'本组没有新的作答记录。');
   }else if(summary){
    row('延迟回忆 · 自评',recallText(summary.word,'本组没有延迟词义回忆'));
    row('即时纠错 · 自评',result.corrections?recallText(summary.repair,'')+'（不计入延迟回忆）':'本组没有即时纠错');
    const {correct,incorrect}=summary.skill;
    row('延迟专项 · 判题',correct+incorrect?'答对 '+correct+' 项，答错 '+incorrect+' 项':'本组没有延迟专项题');
   }else{
    row('本组历史统计未细分',result.delayed?'延迟检测 '+result.delayed+' 项，原记录通过 '+result.delayedCorrect+' 项。':'本组没有延迟检测记录。');
    if(result.corrections){
     const unknown=result.corrections-result.repairRecalled-result.repairMissed;
     const outcomes=[];
     if(result.repairRecalled)outcomes.push('想起 '+result.repairRecalled+' 项');
     if(result.repairMissed)outcomes.push('没想起 '+result.repairMissed+' 项');
     if(unknown)outcomes.push('未记结果 '+unknown+' 项');
     row('即时纠错',outcomes.join('，'));
    }
   }
   if(result.skipped)note.append('已跳过 '+result.skipped+' 项。');
   const next=api.nextReview?.(session.tasks);
   if(next)note.append('最早复习时间 '+next);
   wordReview();
   $('wl-next').textContent='回到今日';
   visible('wl-next',true);
   transfer.hidden=!api.nextContext?.();
   offerNext();
   return;
  }
  if(finished){$('wl-another').textContent='下一组';txt('wl-mode','本组完成');visible('wl-result',true);const matchNote=api.matchFeedback?.()||'';txt('wl-match-feedback',matchNote);visible('wl-match-feedback',!!matchNote);const h=api.matchHighlight?.();if(h){const stage=$('fc-lesson-highlight');stage.dataset.kind=h.kind;txt('fc-lesson-highlight-title',h.title);txt('fc-lesson-highlight-score',h.score);txt('fc-lesson-highlight-detail',h.detail);txt('fc-lesson-rewards','查看卡包 · '+h.rewards+' 个新奖励');visible('fc-lesson-rewards',h.rewards>0);visible('fc-lesson-highlight',true);visible('wl-match-feedback',false);}else delete $('fc-lesson-highlight').dataset.kind;txt('wl-result-new',String(session.newCount));txt('wl-result-review',String(session.wordReviews));$( 'wl-result-skills' ).parentElement.hidden=!session.skillAttempts;txt('wl-result-skills',session.skillAttempts?session.skillCorrect+'/'+session.skillAttempts:'');txt('wl-result-note',session.repairs?`${session.repairs} 个词完成了组内重新提取，之后仍会安排复习。`:'学习记录已保存，之后按记忆情况复习。');$('wl-next').textContent='完成并返回';visible('wl-next',true);visible('wl-another',allowNext&&!!api.nextTasks?.(session.tasks[0]?.kind).length);return;}
  if(active&&!api.taskAvailable(t,session.phase)){
   txt('wl-mode','学习项已更新');
   txt('wl-prompt','这道题或它的学习记录已变化，可以继续下一项。');
   skip.hidden=false;
   return;
  }
  const w=api.word(t.word);if(!w){session=L.advance(session);render();return;}
  if(t.kind==='skill'){
   q=active?api.question(t.skillId,t.variant):session.phase==='skillFeedback'?answeredQuestion:api.question(t.skillId);
   if(!q){session=L.advance(session);render();return;}
   if(active&&session.phase==='skillFeedback')setSkillFeedback(q,active.feedback.response,active.feedback.correct);
   txt('wl-mode',q.dimension?WordWorldExamPractice.labels[q.dimension]:'巩固用法');txt('wl-prompt',q.cue?(q.options?'目标词：'+t.word+' · '+q.cue:'填入本词库目标表达 · '+q.cue):q.target?'选择 “'+q.target+'” 在句中的含义':q.options?'选择合适的表达':'写出对应的英文单词');txt('wl-word',q.prompt);$('wl-word').classList.add('wl-sentence');if(q.target){const pos=q.prompt.toLowerCase().indexOf(q.target.toLowerCase());if(pos>=0){const mark=document.createElement('mark');mark.textContent=q.prompt.slice(pos,pos+q.target.length);$('wl-word').replaceChildren(document.createTextNode(q.prompt.slice(0,pos)),mark,document.createTextNode(q.prompt.slice(pos+q.target.length)))}}
   const judged=session.phase==='skillFeedback';visible('wl-skip-skill',!judged);
   if(q.options){q.options.forEach((option,i)=>{const b=document.createElement('button');b.type='button';b.textContent=option;if(judged){b.disabled=true;if(i===q.correct||i===chosenResponse){b.dataset.outcome=i===q.correct?'correct':'incorrect';const label=document.createElement('small');label.textContent=i===q.correct?(i===chosenResponse?'你的答案 · 正确':'正确答案'):'你的答案';b.append(label)}}else b.onclick=()=>answer(i);$('wl-options').appendChild(b)})}else if(!judged){visible('wl-form',true);$('wl-input').value='';}
   if(judged){if(!q.options){visible('wl-user-response',true);txt('wl-user-answer',String(chosenResponse)==='—'?'未作答':String(chosenResponse));}txt('wl-feedback',feedback);$('wl-feedback').dataset.correct=String(feedbackCorrect);if(q.structure){visible('wl-sentence-breakdown',true);txt('wl-sentence-structure',q.structure);txt('wl-sentence-note',q.note);}$('wl-next').textContent='继续';visible('wl-next',true);}return;
  }
  const focus=api.sense?.(w.word);
  if(covered==='expression'){reverseCard();return;}
  const beforeReveal=session.phase==='probe';
  const refs=exam.references(w.word,t.examGroup),count=refs.length;
  const attempts=Math.max(0,api.attempts(w.word)-Number(session.phase==='graded'));
  const fallback=t.review&&!t.exampleOrder&&!t.examGroup&&count?attempts%count:0;
  const offset=selectedExample??savedOffset(t,refs,fallback);
  const examCue=!covered&&session.phase!=='retry'&&(!beforeReveal||(!t.review&&!t.repair))?
   exam.context(w.word,exampleIndex(t,offset,count),t.examGroup):null;
  const context=examCue?{cue:examCue,source:'真题语境'}:null;
  $('wl-word').classList.remove('wl-sentence');txt('wl-mode',session.recap?'回看'+session.recap.label+(session.recap.noun||'新词'):t.repair?'再记一次':t.review?'复习单词':'认识新词');txt('wl-word',w.word);txt('wl-phonetic',w.phonetic);const meta=api.examInfo?.(w);if(meta){txt('wl-tier',meta.tier+(meta.importance?' · #'+meta.importance:''));$('wl-tier').dataset.level=meta.level;txt('wl-examcount',meta.exam?(meta.exam.rank===null?'统计正文未检出':'英语一 '+meta.exam.total+' 次 · '+meta.exam.years+'/16 年'):'暂无英语一统计');visible('wl-examline',true);if(meta.importance||meta.exam){txt('wl-evidence-text',[meta.importance?'综合重要性 #'+meta.importance:'',meta.exam?'2010–2025 完形、阅读 A、翻译正文：直接 '+meta.exam.exact+' 次，词形推断 '+meta.exam.inferred+' 次；'+(meta.exam.rank===null?'未检出不等于不考。':'英语一估计词频 #'+meta.exam.rank+'。'):'',meta.sourceRank?'混合考试来源词频 #'+meta.sourceRank+'（非英语一专属）':''].filter(Boolean).join(' · '));$('wl-evidence').open=false;visible('wl-evidence',true)}}
  bookmark.hidden=false;
  api.bookmark(bookmark,{term:w.word,excerpt:examCue?examCue.before+examCue.target+examCue.after:''});
  const ref=examCue&&refs[exampleIndex(t,offset,count)];
  const pronunciationHint=ref&&WordWorldReading.usage(t.word,ref,examCue);
  audio(wordAudio,{word:w.word,cueKey:ref&&WordWorldStudyVocabulary.cueKey(ref),pos:pronunciationHint?.pos,sense:pronunciationHint?.sense});
  wordAudio.hidden=!wordAudio.childElementCount;
  visible('wl-speak',!window.WordWorldPronunciation);
  if(covered){
   txt('wl-prompt','只看单词，回想刚才的意思和搭配。');
   txt('wl-reveal','核对释义');
   visible('wl-reveal',true);
   return;
  }
  if(session.phase==='probe'){
   const inContext=!t.review&&!t.repair&&context;
   txt('wl-prompt',inContext?'读例句，想想高亮词的意思。':t.repair?'再想一次，刚才这个词在句中怎么用？':'先想一想，这个词是什么意思？');
   if(inContext){
    shownContext=true;
    const excerpt=element('p','','wl-context-text');
    sentence(excerpt,context.cue);
    previewPanel.append(excerpt);
    audio(previewPanel,{example:excerpt.textContent});
    previewPanel.hidden=false;
   }
   $('wl-reveal').textContent=t.repair?'回看刚才的用法':'查看释义';
   visible('wl-reveal',true);
   return;
  }
  if(session.phase==='retry'){txt('wl-prompt','现在遮住释义，再回想一次。');$('wl-reveal').textContent='核对答案';visible('wl-reveal',true);return;}
  const strategy=api.reviewStrategy?.(t,!!examCue);
  const instruction=strategy==='repair'?'这个词多次没想起，先找一处好记的线索。':
   t.repair?'把刚才的意思放回原句。':t.review?'先核对词义，再看它在句中怎么用。':
   examCue?'连着高亮词前后的词一起读。':'核对词义和读音。';
  txt('wl-prompt',session.recap?'回想后对照词义和用法。':instruction);
  directions.hidden=t.repair||session.phase!=='answer';
  reversePrompt=!directions.hidden&&!examCue?vocab.reverseCue(w):null;
  reverse.hidden=!reversePrompt;
  reverse.textContent=reversePrompt?.phrase?'看义想搭配':'看义想词';
  meaningLabel.textContent='常见义';
  comparison.replaceChildren();
  $('wl-more').querySelector('summary').textContent='更多义项';
  txt('wl-meaning',(examCue?w.meaning:focus?.base||w.meaning)||'暂无释义');
  const other=[!examCue&&focus&&w.meaning!==focus.base?w.meaning:'',w.extraMeaning||''].filter(Boolean).join('；');
  txt('wl-extra',other);
  visible('wl-more',!!other);
  $('wl-more').open=false;
  if(focus&&!examCue){
   visible('wl-sense',true);
   txt('wl-sense-kind',focus.kind==='polysemy'?'熟词僻义':'重点搭配');
   txt('wl-sense-base','常见义：'+focus.base);
   visible('wl-sense-base',focus.kind==='polysemy');
   txt('wl-sense-focus',context?.meaning||focus.focus);
   txt('wl-sense-phrase',focus.phrase);
   txt('wl-sense-contrast',focus.contrast);
  }
  const example=$('wl-example');
  example.hidden=true;
  example.replaceChildren();
  if(context)showExamples(t,example,exampleAudio,alternatePanel,offset);
  visible('wl-example-zh',false);
  txt('wl-source',context?.source||'');
  visible('wl-explanation',true);
  if(active&&session.phase==='graded'){
   const response=active.feedback.response;
   const repairFeedback={again:'这次仍没想起，之后按到期时间复习。',hard:'这次费力想起，之后按到期时间复习。',good:'这次已想起，之后按到期时间复习。'};
   const note=t.repair?repairFeedback[response]:response==='again'?'组末会再遇到这个词。':
    response==='hard'&&examCue?'下次复习先回到这句。':'已保存，之后按到期时间继续复习。';
   txt('wl-feedback',note);
   $('wl-next').textContent='继续';
   visible('wl-next',true);
  }else if(session.recap){
   $('wl-next').textContent=session.index+1===session.tasks.length?'完成回看':'下一个词';
   visible('wl-next',true);
  }else if(t.repair&&session.phase==='answer'){
   $('wl-next').textContent='遮住释义';
   visible('wl-next',true);
  }else visible('wl-ratings',true);
 }
 function rate(value){
  if(!session||session.recap||moving||covered)return;
  const result=L.rating(session,value);
  if(!result)return;
  const task=L.current(session),seconds=started?(Date.now()-started)/1000:0;
  const refs=exam.references(task.word,task.examGroup);
  const cue=Number.isInteger(selectedExample)?vocab.cueKey(refs[exampleIndex(task,selectedExample,refs.length)]):'';
  if(cue){
   result.next.tasks=result.next.tasks.map(row=>row.id===task.id||row.id===task.id+':repair'?{...row,seenCue:cue}:row);
  }
  const assisted=shownContext||(!task.review&&!task.repair&&!!refs.length);
  if(active){
   transition({...result.next,index:session.index,phase:'graded'},
    {kind:task.repair?'repair':'word',response:value,seconds,assisted,cue},'wl-next');
   return;
  }
  if(result.event)api.recordWord(task.word,value,seconds,assisted,cue);
  else api.recordRepair?.(seconds);
  session=result.next;
  started=Date.now();
  render();
  $('wl-shell').scrollTop=0;
  $('wl-shell').focus({preventScroll:true});
 }
 function setSkillFeedback(question,response,correct){
  answeredQuestion=question;
  chosenResponse=response;
  feedbackCorrect=correct;
  const expected=question.options?question.options[question.correct]:question.answer;
  feedback=(correct?'目标答案正确。':question.options?'正确选项：'+expected+'。':
   '参考目标表达：'+expected+'。'+(question.dimension?'其他合理表达可能成立，本题仅核对指定目标。':''))+
   (question.explanation?' '+question.explanation:'');
 }
 function answer(response){
  if(!session||!q||moving||(!q.options&&!String(response).trim()))return;
  const task=L.current(session),correct=WordWorldExamPractice.check(q,response);
  const result=L.answerSkill(session,response,correct);
  if(!result)return;
  const seconds=started?(Date.now()-started)/1000:0;
  if(active){transition(result.next,{kind:'skill',response,seconds},'wl-next');return;}
  setSkillFeedback(q,response,correct);
  api.recordSkill(task.skillId,response,seconds);
  session=result.next;
  render();
 }
 async function close(follow){
  if(!session||moving)return;
  if(covered){uncover();return;}
  if(needsRefresh){location.reload();return;}
  if(active&&!L.current(session)&&!await transition(null))return;
  const recap=session.recap;
  session=null;
  active=null;
  window.WordWorldPronunciation?.stop();
  visible('wl-shell',false);
  document.documentElement.style.overflow='';
  if(!recap)api.onClose(typeof follow==='function');
  if(returnFocus?.isConnected)returnFocus.focus?.();
  returnFocus=null;
  if(recap)recap.after?.();
  else if(typeof follow==='function')follow();
 }
 $('wl-reveal').onclick=()=>{
  if(!session||moving)return;
  if(covered){uncover();return;}
  if(active){transition(L.reveal(session),undefined,'wl-meaning');return;}
  session=L.reveal(session);
  render();
  $('wl-meaning').focus({preventScroll:true});
 };
 $('wl-next').onclick=()=>{
  if(!session)return;
  if(!L.current(session)){close();return;}
  if(session.recap&&session.phase!=='answer')return;
  const next=session.recap||['skillFeedback','graded'].includes(session.phase)?L.advance(session):L.hide(session);
  if(active){transition(next,undefined,next.phase==='retry'?'wl-reveal':undefined);return;}
  session=next;
  if(session.phase!=='retry')started=Date.now();
  render();
  $('wl-shell').scrollTop=0;
  $('wl-shell').focus?.({preventScroll:true});
 };
 $('wl-another').onclick=()=>{
  if(!session||L.current(session))return;
  if(active){
   if(moving||needsRefresh)return;
   const next=api.nextLesson();
   if(next)transition(next);
   else{
    $('wl-another').hidden=true;
    localStatus.textContent='今天的计划已完成。';
    $('wl-next').focus();
   }
   return;
  }
  const tasks=api.nextTasks?.(session.tasks[0]?.kind)||[];
  if(!tasks.length){close();return;}
  api.onStart?.();
  session=L.create(tasks);
  started=Date.now();
  render();
  $('wl-shell').scrollTop=0;
  $('wl-shell').focus?.();
 };
 $('wl-close').onclick=()=>close();
 $('fc-lesson-rewards').onclick=()=>{if(session&&!L.current(session))close(()=>api.openRewards?.());};
 $('wl-shell').addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();close();return;}
  if(event.key!=='Tab')return;
  const controls=[...$('wl-shell').querySelectorAll('button:not([disabled]),input:not([disabled]),summary')].filter(el=>el.getClientRects().length);
  const first=controls[0],last=controls.at(-1);
  if(!first)return;
  if(event.shiftKey&&(document.activeElement===first||document.activeElement===$('wl-shell'))){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 });
 $('wl-speak').onclick=()=>{const t=L.current(session);if(t)api.speak?.(t.word);};
 $('wl-ratings').onclick=e=>{const button=e.target.closest('[data-wl-rating]');if(button)rate(button.dataset.wlRating);};
 $('wl-form').onsubmit=e=>{e.preventDefault();answer($('wl-input').value);};
 $('wl-skip-skill').onclick=()=>{if(q)answer(q.options?-1:'—');};
 function present(next){
  returnFocus=document.activeElement;
  covered=false;
  session=next;
  started=Date.now();
  localStatus.textContent='';
  retry.hidden=true;
  $('wl-shell').scrollTop=0;
  visible('wl-shell',true);
  document.documentElement.style.overflow='hidden';
  render();
  if(active&&!L.current(session))return true;
  if(active&&$('wl-word').textContent)$('wl-word').focus({preventScroll:true});
  else $('wl-shell').focus?.();
  return true;
 }
 return {
  start(tasks,continuation=false,recap=false){
   if(!tasks.length||session)return false;
   allowNext=continuation&&!recap;
   if(!recap)api.onStart?.();
   return present({...L.create(tasks),recap});
  },
  resume(saved){
   if(session||!saved)return false;
   allowNext=false;
   active=saved;
   return present(saved.lesson);
  },
  isOpen:()=>!!session,interrupt(){started=0},close
 };

 }
 window.WordWorldLessonUI={mount};
})();

/* Descriptive learner-facing analytics. No inferred exam scores or mastery claims. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldStudyAnalysis=api;})(typeof window==='undefined'?null:window,function(){
 'use strict';
 const DAY=86400000, count=x=>Number.isSafeInteger(x)&&x>=0?x:0, pct=(a,b)=>b?Math.round(100*a/b):null;
 const dateKey=t=>new Date(t).toISOString().slice(0,10);
 function get(obj,id){return obj&&Object.hasOwn(obj,id)?obj[id]:undefined;}
 function summarize({words,bank=[],state={},key=w=>w,exam=()=>null,isPolysemy=()=>false,now=new Date(),today=now.toLocaleDateString('sv-SE'),period=7}){
  const end=Date.parse(today+'T00:00:00Z'),n=period===30?30:7,at=now.getTime();
  const byWord=new Map(words.map(w=>[key(w.word),w])),byItem=new Map(bank.map(i=>[i.id,i]));
  const active=words.filter(w=>get(state.progress,key(w.word))), known=words.filter(w=>!get(state.progress,key(w.word))&&get(state.known,key(w.word))===true);
  const dueWords=active.filter(w=>{const p=get(state.progress,key(w.word));return Number.isFinite(Date.parse(p.due))&&Date.parse(p.due)<=at;});
  const weak=active.filter(w=>get(state.progress,key(w.word)).lastRating==='again');
  const records=state.abilities||state.skills||{},seen=bank.filter(i=>get(records,i.id)),dueItems=seen.filter(i=>Date.parse(get(records,i.id).memory?.due||get(records,i.id).due)<=at);
  const wrong=i=>{const r=get(records,i.id);return r?.lastCorrect===false||r?.lastRating==='again';};
  const groups=['P0','P1','P2','P3'].map((id,i)=>{const group=words.filter(w=>w.priority?.level===id);return {id,label:['核心词','重点词','基础词','补充词'][i],total:group.length,studied:group.filter(w=>get(state.progress,key(w.word))).length,known:group.filter(w=>!get(state.progress,key(w.word))&&get(state.known,key(w.word))===true).length};});
  const recurring=words.filter(w=>(exam(w)?.years??0)>=5), recurringStudied=recurring.filter(w=>get(state.progress,key(w.word))).length;
  const events=Array.isArray(state.evidence)?state.evidence:[];
  const latestWords=new Map(),latestItems=new Map(),start=end-29*DAY,byDay=new Map(),failureDays=new Map(),intervalLatest=new Map();
  for(const e of events){const d=Date.parse(e.day+'T00:00:00Z'),t=Date.parse(e.at);if(!Number.isFinite(t)||t>at||!Number.isFinite(d)||d>end)continue;
   if(e.kind==='ability'&&byItem.has(e.id)){const v=byDay.get(e.day)||0;byDay.set(e.day,v+1);}
   if(d<start||e.assisted||e.first||(Number.isFinite(e.gapMs)&&e.gapMs<DAY))continue;
   const m=e.kind==='word'&&e.delayed&&!e.assisted&&byWord.has(e.id)&&['again','hard','good','easy'].includes(e.result)?latestWords:e.kind==='ability'&&e.delayed&&!e.first&&byItem.has(e.id)&&typeof e.correct==='boolean'?latestItems:null;
   if(m&&(!m.has(e.id)||Date.parse(m.get(e.id).at)<=t))m.set(e.id,e);
   if(!m)continue;
   const identity=e.kind+':'+e.id, failed=e.kind==='word'?e.result==='again':!e.correct;
   if(failed){const days=failureDays.get(identity)||new Set();days.add(e.day);failureDays.set(identity,days);}
   if(e.kind==='word'&&Number.isFinite(e.gapMs)&&e.gapMs>=DAY&&(!intervalLatest.has(e.id)||Date.parse(intervalLatest.get(e.id).at)<=t))intervalLatest.set(e.id,e);
  }
  const metric=es=>({total:es.length,correct:es.filter(e=>e.kind==='word'?e.result!=='again':e.correct).length});
  const recent=[...latestWords.values()].sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
  const outcomes=result=>recent.filter(e=>e.result===result).map(e=>e.id);
  const missed=outcomes('again'),effortful=outcomes('hard');
  const wordOutcomes={missed,effortful,fluent:recent.length-missed.length-effortful.length};
  const recall=metric(recent),usageRecall=metric([...latestItems.values()].filter(e=>byItem.get(e.id)?.skill!=='spelling'));
  const usages=bank.filter(i=>i.skill==='context'||i.skill==='collocation');const learnedUsage=usages.filter(i=>get(records,i.id));
  const skills=['context','collocation','spelling'].map((skill,i)=>{const all=bank.filter(x=>x.skill===skill),done=all.filter(x=>get(records,x.id));return {label:['语境义项','搭配','拼写'][i],total:all.length,studied:done.length,weak:done.filter(wrong).length,delayed:metric([...latestItems.values()].filter(e=>byItem.get(e.id)?.skill===skill))};});
  const windowDays=offset=>Array.from({length:n},(_,i)=>{const date=dateKey(end-(n-1-i+offset)*DAY),d=get(state.daily,date)||{},fresh=count(d.new),reviews=Math.max(0,count(d.reviews)-fresh),usage=byDay.get(date)||0;return {date,fresh,reviews,usage,active:fresh+reviews+usage>0};});
  const days=windowDays(0),prior=windowDays(n),aggregate=rows=>rows.reduce((s,d)=>({fresh:s.fresh+d.fresh,reviews:s.reviews+d.reviews,usage:s.usage+d.usage,active:s.active+Number(d.active)}),{fresh:0,reviews:0,usage:0,active:0}),totals=aggregate(days),previous=aggregate(prior);const due=dueWords.length+dueItems.length;
  const overdue=dueWords.filter(w=>Date.parse(get(state.progress,key(w.word)).due)<=at-DAY).length+dueItems.filter(i=>Date.parse(get(records,i.id).memory?.due||get(records,i.id).due)<=at-DAY).length;
  const weakUsages=learnedUsage.filter(wrong),weakIds=new Set([...weak.map(w=>key(w.word)),...weakUsages.map(i=>key(i.word))]);
  const weakWordIds=new Set(weak.map(w=>key(w.word))),dueWordIds=new Set(dueWords.map(w=>key(w.word))),wrongByWord=new Map(),dueByItem=new Set(dueItems.map(i=>i.id));
  for(const i of weakUsages){const id=key(i.word),group=wrongByWord.get(id)||[];group.push({id:i.id,skill:i.skill,explanation:i.explanation||''});wrongByWord.set(id,group);}
  const weakDetails=words.filter(w=>weakIds.has(key(w.word))).map(w=>({word:w.word,meaning:w.meaning||'',tier:w.priority?.level||'',rank:w.priority?.rank??Infinity,forgot:weakWordIds.has(key(w.word)),usages:wrongByWord.get(key(w.word))||[],due:(weakWordIds.has(key(w.word))&&dueWordIds.has(key(w.word)))||(wrongByWord.get(key(w.word))||[]).some(i=>dueByItem.has(i.id))})).sort((a,b)=>Number(b.due)-Number(a.due)||a.rank-b.rank||a.word.localeCompare(b.word));
  // Only current failed knowledge with at least two separate delayed failure days is recurrent.
  const weakTasks=[];
  for(const w of weakDetails){const id=key(w.word);w.repeatDays=Math.max(w.forgot?(failureDays.get('word:'+id)?.size||0):0,...w.usages.map(i=>failureDays.get('ability:'+i.id)?.size||0),0);
   if(w.forgot&&dueWordIds.has(id))weakTasks.push({id:'word:'+w.word,kind:'word',word:w.word,review:true,due:get(state.progress,id).due});
   for(const i of w.usages){const r=get(records,i.id),d=r.memory?.due||r.due;if(Date.parse(d)<=at)weakTasks.push({id:'skill:'+i.id,kind:'skill',word:w.word,skillId:i.id,due:d});}
  }
  weakDetails.sort((a,b)=>Number(b.due)-Number(a.due)||Number(b.repeatDays>=2)-Number(a.repeatDays>=2)||a.rank-b.rank||a.word.localeCompare(b.word));
  const order=new Map(weakDetails.map((w,i)=>[w.word,i]));weakTasks.sort((a,b)=>order.get(a.word)-order.get(b.word)||Date.parse(a.due)-Date.parse(b.due));
  const intervals=[{label:'1–2 天',min:1,max:3},{label:'3–6 天',min:3,max:7},{label:'7 天以上',min:7,max:Infinity}].map(b=>({...b,...metric([...intervalLatest.values()].filter(e=>e.gapMs/DAY>=b.min&&e.gapMs/DAY<b.max))}));
  // Current scheduled workload, not a forecast of future FSRS re-scheduling.
  const workload=Array.from({length:8},(_,i)=>({label:i===0?'已到期':i===1?'今日稍后':dateKey(end+(i-1)*DAY).slice(5).replace('-','/'),words:0,usages:0}));
  const addDue=(value,kind)=>{const t=Date.parse(value);if(!Number.isFinite(t))return;const dayOffset=Math.round((Date.parse(new Date(t).toLocaleDateString('sv-SE')+'T00:00:00Z')-end)/DAY);const i=t<=at?0:dayOffset+1;if(i>=0&&i<workload.length)workload[i][kind]++;};
  for(const w of active)addDue(get(state.progress,key(w.word)).due,'words');for(const i of seen){const r=get(records,i.id);addDue(r.memory?.due||r.due,'usages');}
  const needs=weakDetails.slice(0,5).map(w=>w.word);
  const poly=usages.filter(i=>i.skill==='context'&&isPolysemy(i.word)),polySeen=poly.filter(i=>get(records,i.id));
  const suggestion=due?{title:'先巩固到期词汇',detail:overdue?`还有 ${due} 项到期任务，其中 ${overdue} 项已逾期一天以上。先复习，再增加新词。`:`还有 ${due} 项到期任务，完成后再学习新词。`,action:'review'}:weak.length||weakUsages.length?{title:'留意容易忘记的用法',detail:`有 ${weak.length} 个单词最近未想起、${weakUsages.length} 项用法最近答错。可先查阅这些词，之后仍按原计划复习。`,action:'weak'}:active.length===0?{title:'从核心词开始',detail:'完成第一组学习，逐步建立个人记忆记录。',action:'study'}:recall.total<5?{title:'保持间隔学习',detail:'隔天复习后，才能观察较可靠的记忆保持情况。',action:'study'}:{title:'按计划继续积累',detail:'保持每日学习节奏，优先补足核心词。',action:'study'};
  return {studied:active.length,total:words.length,known:known.length,wordOutcomes,due,weak:weak.length,needs,weakDetails,weakTasks,intervals,workload,recurrent:weakDetails.filter(w=>w.repeatDays>=2).length,groups,recurring:{total:recurring.length,studied:recurringStudied},usage:{total:usages.length,studied:learnedUsage.length,weak:learnedUsage.filter(wrong).length},polysemy:{total:poly.length,studied:polySeen.length},recall,usageRecall,skills,days,period:n,totals,previous:previous.active?previous:null,overdue,suggestion};
 }
 return {summarize,pct};
});

(function(){'use strict';const A=window.WordWorldStudyAnalysis;
 function mount({read,open,study,route,hasCue,reread,scope='当前词库'}){
  const $=id=>document.getElementById(id),root=$('study-analysis');let period=7,view='overview',latest,weakLimit=8;
  const set=(id,value)=>{$(id).textContent=String(value)};
  function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=String(text);return e;}
  function bar(parent,label,studied,total){const wrap=el('div','sa-level'),heading=el('div','sa-level-label');heading.append(el('b','',label),el('small','',`${studied} / ${total}`));const track=el('div','sa-progress'),fill=el('i');fill.style.width=(A.pct(studied,total)||0)+'%';track.append(fill);track.setAttribute('role','progressbar');track.setAttribute('aria-label',label+'已学覆盖');track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','100');track.setAttribute('aria-valuenow',String(A.pct(studied,total)||0));wrap.append(heading,track);parent.append(wrap);}
  function recall(parent,label,m,objective=false){
   const box=el('div','sa-recall-box');
   const score=m.total>=5?A.pct(m.correct,m.total)+'%':m.total?m.correct+' / '+m.total:'待复测';
   const caption=m.total?(objective?'答对 ':'想起 ')+m.correct+' / '+m.total+(objective?' 项':' 词'):'暂无隔天记录';
   box.append(el('small','',label),el('b','',score),el('small','',m.total&&m.total<5?'记录较少，暂不计比例':caption));
   parent.append(box);
  }
  function drawBreakdown(s){
   const root=$('sa-word-breakdown'),button=$('sa-reread');
   root.hidden=!s.recall.total;
   root.replaceChildren();
   const track=el('div','sa-count-track'),legend=el('div','sa-count-list');
   track.setAttribute('aria-hidden','true');
   const {fluent,effortful,missed}=s.wordOutcomes;
   for(const [label,kind,n] of [['顺利想起','fluent',fluent],['费力想起','effortful',effortful.length],['没想起','missed',missed.length]]){
    const segment=el('span',kind);
    segment.style.flexGrow=n;
    track.append(segment);
    const item=el('div',kind);
    item.append(el('b','',n),el('small','',label));
    legend.append(item);
   }
   root.append(el('h3','','单词自评明细'),track,legend);
   const focus=[...missed,...effortful].filter(hasCue);
   button.hidden=!focus.length;
   button.textContent='重读薄弱词原句 · '+focus.length+' 词';
   button.onclick=()=>reread(focus);
  }
  function recommendation(s){
   const next=route(),saved=next.kind==='resume',done=next.kind==='done'||next.kind==='budget';
   const weak=!saved&&s.suggestion.action==='weak'&&s.needs.length;
   let {title,detail}=s.suggestion;
   let label=weak?'查看薄弱词':next.review?'开始到期复习':'继续学习';
   if(saved||done||next.kind==='practice'||next.kind==='unavailable'){
    title=$('pg-home-title').textContent;
    detail=$('pg-home-meta').textContent;
    label=$('pg-start').textContent;
   }
   set('sa-next-title',title);
   set('sa-next-detail',detail);
   const action=$('sa-action');
   action.textContent=label;
   action.onclick=weak&&!done&&next.kind!=='unavailable'?()=>selectView('review'):study;
   const review=$('sa-review-action');
   review.hidden=!saved&&!next.review&&next.kind!=='practice';
   review.textContent=label;
   review.onclick=study;
  }
  const chart=$('sa-chart'),previousDay=$('sa-previous-day'),nextDay=$('sa-next-day');
  let selectedDay='',cursor=0;
  function selectDay(index){
   const days=latest.days;
   cursor=Math.min(days.length-1,Math.max(0,index));
   const d=days[cursor];
   selectedDay=d.date;
   chart.setAttribute('aria-valuenow',String(cursor+1));
   const counts='新词 '+d.fresh+' · 复习 '+d.reviews+' · 用法 '+d.usage;
   chart.setAttribute('aria-valuetext',d.date+' '+counts);
   previousDay.disabled=cursor===0;
   nextDay.disabled=cursor===days.length-1;
   set('sa-focus-date',d.date.slice(5).replace('-','/')+(nextDay.disabled?' · 今天':''));
   set('sa-focus-counts',counts);
   Array.from(chart.children).forEach((bar,i)=>bar.classList.toggle('selected',i===cursor));
  }
  function drawActivity(s){
   const dates=$('sa-chart-dates'),axis=$('sa-axis');
   const peak=Math.max(4,...s.days.map(d=>d.fresh+d.reviews)),step=Math.ceil(peak/4);
   chart.replaceChildren();
   axis.replaceChildren();
   for(let i=4;i>=0;i--)axis.append(el('span','',i*step));
   chart.style.setProperty('--sa-n',period);
   chart.setAttribute('aria-valuemax',String(period));
   chart.setAttribute('aria-label','最近 '+period+' 天学习活动，选择日期');
   for(const d of s.days){
    const bar=el('div','sa-bar');
    bar.setAttribute('aria-hidden','true');
    for(const n of [d.reviews,d.fresh]){
     const segment=el('i');
     segment.style.height=n/(step*4)*100+'%';
     bar.append(segment);
    }
    chart.append(bar);
   }
   dates.replaceChildren(...[0,Math.floor((period-1)/2),period-1].map(i=>el('span','',s.days[i].date.slice(5).replace('-','/'))));
   const day=s.days.findIndex(d=>d.date===selectedDay);
   selectDay(day<0?period-1:day);
  }
  previousDay.onclick=()=>selectDay(cursor-1);
  nextDay.onclick=()=>selectDay(cursor+1);
  chart.onkeydown=e=>{
   const index={ArrowLeft:cursor-1,ArrowDown:cursor-1,ArrowRight:cursor+1,ArrowUp:cursor+1,Home:0,End:period-1}[e.key];
   if(typeof index==='number'){e.preventDefault();selectDay(index)}
  };
  function selectFromPointer(e){
   const rect=chart.getBoundingClientRect();
   const index=Math.floor((e.clientX-rect.left)*period/rect.width);
   if(index!==cursor)selectDay(index);
  }
  chart.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   chart.setPointerCapture(e.pointerId);
   selectFromPointer(e);
  };
  chart.onpointermove=e=>{
   if(chart.hasPointerCapture(e.pointerId))selectFromPointer(e);
  };
  $('my-week-chart').onclick=e=>{
   const day=e.target.closest('.ww-week-col')?.dataset.day;
   if(!day)return;
   selectedDay=day;
   view='trend';
   period=7;
   render();
   chart.focus({preventScroll:true});
   $('sheet-content').scrollTop=0;
  };
  function selectView(next){view=next;root.querySelectorAll('[data-sa-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.saView===view)));root.querySelectorAll('[data-sa-panel]').forEach(p=>p.hidden=p.dataset.saPanel!==view);}
  function drawWeak(){const s=latest,container=$('sa-weak-words');container.replaceChildren();set('sa-weak-total',s.weakDetails.length+' 词');$('sa-recurrent').hidden=!s.recurrent;set('sa-recurrent',`${s.recurrent} 个词在不同日期反复遗忘或答错`);set('sa-weak-note',s.weakDetails.length?'最近一次未想起或用法答错的词；不等同于永久遗忘。查阅不会重置复习时间。':'暂无薄弱词汇记录。继续正常学习，系统会自动整理。');
   for(const w of s.weakDetails.slice(0,weakLimit)){const b=el('button','sa-weak-row');b.type='button';const info=el('span','sa-weak-info'),head=el('span','sa-weak-head');head.append(el('strong','',w.word));if(w.tier)head.append(el('small','sa-tier',w.tier));info.append(head,el('small','sa-weak-meaning',w.meaning));const reasons=[w.forgot?'词义未想起':'',w.usages.length?`${w.usages.length} 项用法答错`:'',w.repeatDays>=2?'反复困难':''].filter(Boolean).join(' · ');info.append(el('span','sa-reason',reasons));b.append(info,el('span','sa-weak-due',w.due?'已到期 ›':'查看 ›'));b.onclick=()=>open(w.word);container.append(b);}
   if(s.weakDetails.length>weakLimit){const b=el('button','sa-text-button sa-more','显示更多');b.type='button';b.onclick=()=>{weakLimit+=8;drawWeak()};container.append(b)}
  }
  function render(){const input=read();latest=A.summarize({...input,period});const s=latest,week=period===7?s:A.summarize({...input,period:7});
   set('sa-scope',scope);set('sa-learned',s.studied.toLocaleString('zh-CN'));set('sa-total',`/ ${s.total.toLocaleString('zh-CN')} 词`);$('sa-overall').querySelector('i').style.width=(A.pct(s.studied,s.total)||0)+'%';$('sa-overall').setAttribute('aria-valuenow',String(A.pct(s.studied,s.total)||0));
   set('sa-due',s.due);set('sa-weak',s.weak);set('sa-usage',s.usage.studied);set('sa-new',s.totals.fresh);set('sa-reviews',s.totals.reviews);set('sa-days',`${s.totals.active}/${period}`);set('sa-week-new',week.totals.fresh);set('sa-week-reviews',week.totals.reviews);set('sa-week-days',`${week.totals.active}/7`);set('sa-usage-activity',`用法 ${s.totals.usage} 次`);const delta=n=>n>0?'+'+n:String(n);$('sa-comparison').hidden=!s.previous;set('sa-comparison',s.previous?`较前 ${period} 天：新词 ${delta(s.totals.fresh-s.previous.fresh)} · 复习 ${delta(s.totals.reviews-s.previous.reviews)} · 学习日 ${delta(s.totals.active-s.previous.active)}`:'');
   drawActivity(s);
   const dayRows=$('sa-day-rows');dayRows.replaceChildren();for(const [idx,values] of [['日期','新学','复习','用法'],...s.days.slice().reverse().map(d=>[d.date.slice(5).replace('-','/'),d.fresh,d.reviews,d.usage])].entries()){const r=el('div','sa-day-row');r.setAttribute('role','row');for(const v of values){const cell=el('span','',v);cell.setAttribute('role',idx===0?'columnheader':'cell');r.append(cell)}dayRows.append(r)}
   const mem=$('sa-recall');mem.replaceChildren();recall(mem,'单词回忆 · 自评',s.recall);recall(mem,'重点用法 · 作答',s.usageRecall,true);drawBreakdown(s);
   const intervals=$('sa-intervals');intervals.replaceChildren();for(const v of s.intervals){const r=el('div','sa-interval-row');r.append(el('span','',v.label),el('b','',v.total>=5?`${A.pct(v.correct,v.total)}%`:'—'),el('small','',v.total?`${v.correct}/${v.total} 词`:'无记录'));intervals.append(r)}
   const load=$('sa-workload');load.replaceChildren();const peak=Math.max(1,...s.workload.map(d=>d.words+d.usages));for(const d of s.workload){const r=el('div','sa-load-row'),track=el('span','sa-load-track'),fill=el('i');fill.style.width=100*(d.words+d.usages)/peak+'%';track.append(fill);r.append(el('span','',d.label),track,el('b','',d.words+d.usages));r.title=`单词 ${d.words}，用法/拼写 ${d.usages}`;load.append(r)}
   const sr=$('sa-skill-rows');sr.replaceChildren();for(const v of s.skills){const r=el('div','sa-skill-row');r.append(el('b','',v.label),el('small','',`${v.studied}/${v.total} 已学 · ${v.weak} 项最近答错`));sr.append(r)}
   const core=$('sa-core'),levels=$('sa-levels');core.replaceChildren();levels.replaceChildren();const g=s.groups[0];bar(core,g.label,g.studied,g.total);bar(core,'多年复现词',s.recurring.studied,s.recurring.total);bar(core,'熟词僻义（练习库）',s.polysemy.studied,s.polysemy.total);bar(levels,'全部重点用法',s.usage.studied,s.usage.total);for(const g of s.groups.slice(1))bar(levels,g.label,g.studied,g.total);set('sa-known',`另有 ${s.known} 个自认熟悉词，未计入已学覆盖。`);
   for(const [id,data,label] of [['word-recall',input.state.wordRecall,'填词'],['dictation',input.state.dictation,'听写']]){
    const w=WordWorldWordRecall.summary(data),voice=id==='dictation',prefix='sa-'+id+'-';
    set(prefix+'count',w.count+' 词已练');
    set(prefix+'info',w.delayed?
     '隔日复测 '+w.delayed+' 词，独立写出 '+w.exact+' 词'+(voice?'。看原句或首字母算用过提示。':'，其中 '+w.switched+' 词换了例句。'):
     w.count?'间隔至少 24 小时再练，看看能否不靠提示写出来。':
     voice?'听真人录音，试着凭声音拼出学过的词。':'用学过的词补全真题原句，看看能否独立写出。');
    set(prefix+'open',w.pending?'继续'+label:w.ready?'复测 '+w.ready+' 词':w.count?'查看'+label+'记录':'去'+label);
   }
   const translations=WordWorldBackTranslation.totals(input.state.backTranslation,input.today);
   const {done,due,pending,scheduled}=translations;
   set('sa-translation-count',done+' 句已完成');
   set('sa-translation-info',due+pending+scheduled?
    '待回译 '+due+' 句 · 进行中 '+pending+' 句 · 已安排 '+scheduled+' 句':
    done?'重看自己的译文、原句和表达笔记。':'遮住英文，凭中文还原真题原句。');
   set('sa-translation-open',due+pending+scheduled+done?'查看回译记录':'开始回译');
   recommendation(s);
   drawWeak();
   root.querySelectorAll('[data-sa-period]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.saPeriod)===period)));selectView(view);
  }
  for(const button of root.querySelectorAll('[data-sa-view],[data-sa-go]')){
   button.addEventListener('click',()=>{
    selectView(button.dataset.saView||button.dataset.saGo);
    $('sheet-content').scrollTop=0;
   });
  }
  for(const button of root.querySelectorAll('[data-sa-period]')){
   button.addEventListener('click',()=>{
    const next=Number(button.dataset.saPeriod)===30?30:7;
    if(next!==period){period=next;render()}
   });
  }
  return {render};
 }
 window.WordWorldStudyAnalysisUI={mount};
})();

/* Integrated personal football league. Rewards completed learning work, never alters memory scheduling. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldFootball=api;})(typeof window==='undefined'?null:window,function(){
 'use strict';
 const ROUND_COUNT=7,REVIEW_LIMIT=20, PROMOTION=15;
 const DIVISIONS=["青训联赛","挑战联赛","精英联赛","冠军联赛"];
 const KITS=[{id:'home',label:'主场绿',primary:'#276249',secondary:'#e6f3eb',pattern:'stripes'},{id:'away',label:'客场蓝',primary:'#284c84',secondary:'#e4ecff',pattern:'sash'},{id:'third',label:'第三球衣',primary:'#622f48',secondary:'#fae9ee',pattern:'hoop'}];
 function kit(id){return KITS.find(k=>k.id===id)||KITS[0];}
 function setKit(s,id){if(!KITS.some(k=>k.id===id)||s.kit===id)return false;s.kit=id;return true;}
 // The football metaphor describes the frozen lesson targets, never prescribes them.
 function tactic(m){if(!m||(!m.newTarget&&!m.reviewTargets?.length))return {id:'waiting',label:'待开球',formation:'—',note:'开始学习后，根据当日计划确定战术。'};if(m.path)return {id:m.path.mode==='review'?'defense':'attack',label:m.path.mode==='review'?'记忆巩固':'语篇进攻',formation:m.path.mode==='review'?'5–4–1':'4–3–3',note:m.path.title+' · 完成学习任务后计入比分。'};if(!m.newTarget)return {id:'defense',label:'防守反击',formation:'5–4–1',note:'今日先稳固记忆，不强制学习新词。'};if(!m.reviewTargets?.length)return {id:'attack',label:'进攻推进',formation:'4–3–3',note:'暂无指定复习任务，按计划积累新词。'};return {id:'balanced',label:'攻守均衡',formation:'4–4–2',note:'兼顾新词积累与到期记忆巩固。'};}
 // Use the established analysis snapshot; no composite player rating or inferred exam score.
 function playerProfile(a={}){const core=a.groups?.find(g=>g.id==='P0')||{},metric=(m)=>({correct:bounded(m?.correct,bounded(m?.total,100000)),total:bounded(m?.total,100000)});return {core:{studied:bounded(core.studied,bounded(core.total,100000)),total:bounded(core.total,100000)},recall:metric(a.recall),usage:metric(a.usageRecall)};}
 const dateOK=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d));
 const unique=xs=>Array.isArray(xs)?[...new Set(xs.filter(x=>typeof x==='string'&&x.length>0&&x.length<=400))]:[];
 const bounded=(n,max)=>Number.isFinite(n)?Math.min(max,Math.max(0,Math.floor(n))):0;
 function score(m){const goal=Number(m.newTarget>0&&m.newDone.length>=m.newTarget),assist=Number(m.reviewTargets.length>0&&m.reviewDone.length>=m.reviewTargets.length),home=goal+assist,away=Math.max(0,Number(m.newTarget>0)+Number(m.reviewTargets.length>0)-1);return {goal,assist,home,away,complete:home===away+1,points:home>away?3:home===away?1:0};}
 function normalize(raw){const out={kit:kit(raw?.kit).id,appearance:window.WordWorldClubAppearance.normalize(raw?.appearance),matches:[]},days=new Set();for(const m of Array.isArray(raw?.matches)?raw.matches:[]){if(!m||!dateOK(m.day)||days.has(m.day))continue;const newTarget=bounded(m.newTarget,40),reviewTargets=unique(m.reviewTargets).slice(0,REVIEW_LIMIT);if(!newTarget&&!reviewTargets.length)continue;const path=window.WordWorldFootballPath.normalize(m.path);const row={day:m.day,newTarget,reviewTargets,newDone:unique(m.newDone).slice(0,newTarget),reviewDone:unique(m.reviewDone).filter(id=>reviewTargets.includes(id)),closed:m.closed===true,quality:[]};if(path&&((path.mode==='recruit'&&newTarget===1)||(path.mode==='review'&&reviewTargets.includes(path.id)))){row.path=path;if(path.mode==='recruit')row.newDone=row.newDone.filter(id=>id===path.id);if(m.pathResult&&Number.isInteger(m.pathResult.total)&&m.pathResult.total===path.cards.length&&Number.isInteger(m.pathResult.correct)&&m.pathResult.correct>=0&&m.pathResult.correct<=m.pathResult.total)row.pathResult={correct:m.pathResult.correct,total:m.pathResult.total,quiz:typeof m.pathResult.quiz==='boolean'?m.pathResult.quiz:null};}row.quality=normalizeQuality(m.quality,row.reviewDone);row.timeline=normalizeTimeline(m.timeline,row);if(score(row).complete)row.closed=true;days.add(row.day);out.matches.push(row);}out.matches.sort((a,b)=>a.day.localeCompare(b.day));const earned=new Set();for(const m of out.matches){const v=score(m);if(v.goal)earned.add(m.day+':recruit');if(v.assist)earned.add(m.day+':review');}out.openedPacks=unique(raw?.openedPacks).filter(id=>earned.has(id));if(Array.isArray(raw?.selectedXI))out.selectedXI=unique(raw.selectedXI).slice(0,11);return out;}
 // Match goals reflect the existing lesson budget. Full debt is reserved before new words.
 function targets({due=[],freshCount=0,remaining=0,goal=20,learned=0,costs={wordReview:15,newWord:35,abilityReview:40,newAbility:40},eligibleSkill=false}={}){
  const available=Math.max(0,Number(remaining)||0),rows=[...new Map(due.filter(r=>typeof r.id==='string'&&Number.isFinite(Date.parse(r.due))).map(r=>[r.id,r])).values()].sort((a,b)=>Date.parse(a.due)-Date.parse(b.due));
  const cost=r=>Math.max(1,Number(r.cost)||15);let spent=0;const reviewTargets=[];
  for(const r of rows){if(spent+cost(r)>available&&reviewTargets.length)break;if(reviewTargets.length>=REVIEW_LIMIT)break;reviewTargets.push(r.id);spent+=cost(r);}
  // The ordinary planner allows one due item even after the daily time budget is exhausted.
  const debt=rows.reduce((sum,r)=>sum+cost(r),0),left=Math.max(0,available-debt),wordCost=Math.max(1,Number(costs.newWord)||35),skillCost=eligibleSkill?Math.max(1,Number(costs.newAbility||costs.abilityReview)||40):0;
  let newTarget=Math.min(bounded(goal-learned,40),bounded(freshCount,40));while(newTarget>0&&newTarget*wordCost+Math.ceil(newTarget/5)*skillCost>left)newTarget--;
  return {newTarget,reviewTargets};
 }
 function settle(s,day){let changed=false;for(const m of s.matches){if(!m.closed&&m.day<day){m.closed=true;changed=true;}}return changed;}
 function current(s,day){return s.matches.find(m=>m.day===day)||null;}
 function start(s,day,plan){if(!dateOK(day))return false;let changed=settle(s,day);if(current(s,day)||s.matches.some(m=>m.day>day))return changed;const t=targets(plan),path=window.WordWorldFootballPath.normalize(plan.path);if(path){t.path=path;t.newTarget=path.mode==='recruit'?1:0;if(path.mode==='review')t.reviewTargets=[path.id,...t.reviewTargets].slice(0,REVIEW_LIMIT);}if(!t.newTarget&&!t.reviewTargets.length)return changed;s.matches.push({day,...t,newDone:[],reviewDone:[],quality:[],timeline:[],closed:false});return true;}
 function record(s,day,{id,fresh=false,kind,quality}={}){if(typeof id!=='string')return false;const m=current(s,day);if(!m||m.closed)return false;const before=score(m);let changed=false;if(fresh&&(m.path?kind==='passage'&&m.path.mode==='recruit'&&id===m.path.id:kind==='word')&&m.newDone.length<m.newTarget&&!m.newDone.includes(id)){m.newDone.push(id);changed=true;}if(!fresh&&m.reviewTargets.includes(id)&&!m.reviewDone.includes(id)){m.reviewDone.push(id);if(quality&&typeof quality.success==='boolean'){m.quality??=[];m.quality.push({id,success:quality.success,recovered:quality.success&&quality.recovered===true});}changed=true;}if(changed){const after=score(m),step=m.newDone.length+m.reviewDone.length;m.timeline??=[];if(!fresh&&quality?.success===true&&quality.recovered===true&&m.reviewDone.includes(id))m.timeline.push({type:'save',step,id});if(!before.goal&&after.goal)m.timeline.push({type:'goal',step});if(!before.assist&&after.assist)m.timeline.push({type:'assist',step});if(after.complete)m.closed=true;}return changed;}
 // A milestone records the actual ordinal of completed match tasks, not a simulated football minute.
 function normalizeTimeline(raw,m){const v=score(m),max=m.newDone.length+m.reviewDone.length,seen=new Set(),recovered=new Set(normalizeQuality(m.quality,m.reviewDone).filter(q=>q.recovered).map(q=>q.id));return (Array.isArray(raw)?raw:[]).filter(e=>{if(!e||!Number.isInteger(e.step)||e.step<1||e.step>max)return false;if(e.type==='goal'&&(!v.goal||e.step<m.newTarget))return false;if(e.type==='assist'&&(!v.assist||e.step<m.reviewTargets.length))return false;if(e.type==='save'&&!recovered.has(e.id))return false;if(!['goal','assist','save'].includes(e.type))return false;const k=e.type==='save'?e.type+':'+e.id:e.type;if(seen.has(k))return false;seen.add(k);return true;}).map(e=>e.type==='save'?{type:e.type,step:e.step,id:e.id}:{type:e.type,step:e.step}).sort((a,b)=>a.step-b.step);}
 function report(m){if(!m)return null;const v=score(m),q=moments(m),timeline=normalizeTimeline(m.timeline,m);const goalsLogged=timeline.some(e=>e.type==='goal')===!!v.goal,assistsLogged=timeline.some(e=>e.type==='assist')===!!v.assist;const completeTimeline=goalsLogged&&assistsLogged&&timeline.filter(e=>e.type==='save').length===q.saves;return {day:m.day,closed:!!m.closed,...v,newWords:m.newDone.length,newTarget:m.newTarget,reviews:m.reviewDone.length,reviewTarget:m.reviewTargets.length,saves:q.saves,correct:q.correct,attempts:q.attempts,timeline,completeTimeline};}
 // Ordered positions are decorative: XI members have no inferred football or linguistic role.
 function lineup(rows=[]){return [rows.slice(0,3),rows.slice(3,6),rows.slice(6,10),rows.slice(10,11)].map((row,i)=>Array.from({length:[3,3,4,1][i]},(_,j)=>row[j]||null));}
 // Quality is separate from match points: only first independent delayed reviews of planned tasks.
 function normalizeQuality(raw,reviewDone){const seen=new Set();return (Array.isArray(raw)?raw:[]).filter(q=>q&&reviewDone.includes(q.id)&&typeof q.success==='boolean'&&!seen.has(q.id)&&seen.add(q.id)).map(q=>({id:q.id,success:q.success,recovered:q.success&&q.recovered===true}));}
 function reviewQuality(events,kind,id,day){const type=kind==='word'?'word':kind==='skill'?'ability':null;if(!type||!id.startsWith(kind+':'))return null;const key=id.slice(kind.length+1),rows=(events||[]).filter(e=>e.kind===type&&e.id===key);const last=rows.at(-1),valid=e=>e.delayed===true&&!e.assisted&&e.first!==true,success=e=>type==='word'?e.result!=='again':e.correct===true;
  if(!last||last.day!==day||!valid(last))return null;
  const badDays=new Set(rows.slice(0,-1).filter(e=>e.day<day&&valid(e)&&!success(e)).map(e=>e.day));
  // Reward a recovery only if the preceding independent delayed attempt was a failure.
  const previous=rows.slice(0,-1).filter(e=>e.day<day&&valid(e)).at(-1);
  return {success:success(last),recovered:success(last)&&badDays.size>=2&&!!previous&&!success(previous)};
 }
 function moments(m){const q=normalizeQuality(m?.quality,m?.reviewDone||[]),saves=q.filter(x=>x.recovered).length,correct=q.filter(x=>x.success).length;return {saves,correct,attempts:q.length,solid:q.length>=5&&correct===q.length&&!!m&&score(m).assist===1,clean:!!m&&m.closed&&score(m).home>0&&score(m).away===0};}
 function summarize(matches){const totals={played:matches.length,w:0,d:0,l:0,points:0,gf:0,ga:0,goals:0,assists:0,saves:0,solid:0,clean:0,newWords:0,reviews:0,pathGroups:0};for(const m of matches){const v=score(m),q=moments(m);totals[v.points===3?'w':v.points===1?'d':'l']++;totals.points+=v.points;totals.gf+=v.home;totals.ga+=v.away;totals.goals+=v.goal;totals.assists+=v.assist;totals.saves+=q.saves;totals.solid+=Number(q.solid);totals.clean+=Number(q.clean);totals.newWords+=m.newDone.filter(id=>id.startsWith('word:')).length;totals.reviews+=m.reviewDone.filter(id=>!id.startsWith('passage:')).length;totals.pathGroups+=Number(!!m.path&&(m.newDone.includes(m.path.id)||m.reviewDone.includes(m.path.id)));}return totals;}
 function table(s,day){const played=s.matches.filter(m=>(m.closed||m.day<day)&&(m.newDone.length||m.reviewDone.length));const active=current(s,day),open=active&&!active.closed;const index=Math.max(0,Math.floor((played.length-(open?0:played.length?1:0))/ROUND_COUNT));const matches=played.slice(index*ROUND_COUNT,(index+1)*ROUND_COUNT);const archive=[];let division=0;for(let offset=0;offset<played.length;offset+=ROUND_COUNT){const group=played.slice(offset,offset+ROUND_COUNT);if(group.length!==ROUND_COUNT)break;const totals=summarize(group),promoted=totals.points>=PROMOTION&&division<DIVISIONS.length-1;archive.push({season:offset/ROUND_COUNT+1,division:DIVISIONS[division],promoted,...totals});if(promoted)division++;}
  // Display the division in which this season is played, not the next earned division.
  const currentArchive=archive.find(a=>a.season===index+1);const currentDivision=currentArchive?.division||DIVISIONS[division];return {season:index+1,...summarize(matches),matches,active,division:currentDivision,nextDivision:DIVISIONS[division],archive,career:summarize(played),promotionTarget:PROMOTION};}
 // Roster positions describe evidence, never create new memory cards or adjust due dates.
 function roster({words=[],state={},key=w=>w,now=new Date()}={}){
  const at=now.getTime(),DAY=86400000,history=new Map(),get=(obj,id)=>obj&&Object.hasOwn(obj,id)?obj[id]:null;
  for(const e of Array.isArray(state.evidence)?state.evidence:[]){const t=Date.parse(e.at);if(e.kind!=='word'||e.delayed!==true||e.assisted||e.first===true||!dateOK(e.day)||!Number.isFinite(t)||t>at||!['again','hard','good','easy'].includes(e.result)||!Number.isFinite(e.gapMs)||e.gapMs<DAY)continue;const rows=history.get(e.id)||[];rows.push(e);history.set(e.id,rows);}
  const groups={academy:[],rotation:[],starter:[],known:[]};
  for(const w of words){if(w.contextKey){const row=window.WordWorldFootballPath.player(w,state,at);groups[row.group].push(row);continue;}const id=key(w.word),p=get(state.progress,id),events=(history.get(id)||[]).sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)),last=events.at(-1);let streak=[];for(const e of events){if(e.result==='again')streak=[];else if(!streak.some(x=>x.day===e.day))streak.push(e);else if(e.gapMs>streak.find(x=>x.day===e.day).gapMs)streak=streak.map(x=>x.day===e.day?e:x);}
   const due=!!p&&Number.isFinite(Date.parse(p.due))&&Date.parse(p.due)<=at,stable=!!p&&p.lastRating!=='again'&&last?.result!=='again'&&streak.length>=2&&streak.some(e=>e.gapMs>=7*DAY);
   const group=p?(stable?'starter':'rotation'):get(state.known,id)===true?'known':'academy';groups[group].push({word:w.word,meaning:w.meaning||'',tier:w.priority?.level||'',rank:w.priority?.rank??Number.MAX_SAFE_INTEGER,due,failed:p?.lastRating==='again'||last?.result==='again',successDays:streak.length});}
  for(const group of Object.values(groups))group.sort((a,b)=>Number(b.due)-Number(a.due)||Number(b.failed)-Number(a.failed)||a.rank-b.rank||a.word.localeCompare(b.word));return groups;
 }
 // A season XI is based only on the frozen match-quality records, not present-day progress.
 function seasonXI(matches=[],words=[],key=w=>w){const catalog=new Map(words.filter(w=>!w.contextKey).map(w=>[key(w.word),w])),latest=new Map();for(const m of [...matches].sort((a,b)=>a.day.localeCompare(b.day))){for(const q of normalizeQuality(m.quality,m.reviewDone||[])){if(!q.id.startsWith('word:'))continue;const id=q.id.slice(5);if(catalog.has(id))latest.set(id,q);}}
  return [...latest].filter(([,q])=>q.success).map(([id,q])=>{const w=catalog.get(id);return {word:w.word,meaning:w.meaning||'',tier:w.priority?.level||'',rank:w.priority?.rank??Number.MAX_SAFE_INTEGER,recovered:q.recovered};}).sort((a,b)=>Number(b.recovered)-Number(a.recovered)||a.rank-b.rank||a.word.localeCompare(b.word)).slice(0,11);
 }
 return {normalize,targets,settle,start,record,score,current,table,moments,reviewQuality,ROUND_COUNT,KITS,kit,setKit,tactic,playerProfile,roster,seasonXI,report,lineup};
});

/* @include app/js/word-topics.js */
/* @include app/js/football-collection.js */
/* @include app/js/football-collection-ui.js */
/* @include app/js/club-appearance.js */
(function(){'use strict';const F=window.WordWorldFootball;
 function mount({read,evidence=()=>[],analysis=()=>({}),rosterData=()=>({}),openWord=()=>{},scope="当前词库",day,plan,save,study,focusReview,navigate,renderLearning}){const $=id=>document.getElementById(id),text=(id,v)=>{$(id).textContent=v;},dialog=$('fc-dialog');let closedAtStart=false,myMode='overview',rosterTab='starter',rosterLimit=5,reportDay=null;
  const C=window.WordWorldFootballCollection;let lessonStart=null;
  const collection=window.WordWorldFootballCollectionUI.mount({read,rosterData,save:()=>{save();hub(read());},openWord:id=>{if(dialog.open)dialog.close();collection.dismissOpening();openWord(id);},bank:()=>window.WWPreviewSkills||[]});
  const descriptions={starter:'已有两次独立延迟回忆成功，仍按原计划复习。',rotation:'已开始学习，继续巩固或积累长期保持证据。',academy:'尚未学习的词汇，按考研重要性逐步引入。'};
  function wordRow(w,label){const b=document.createElement('button');b.type='button';b.className='fc-roster-word';const left=document.createElement('span'),name=document.createElement('strong'),meaning=document.createElement('small'),tag=document.createElement('span');name.textContent=w.word;meaning.textContent=w.meaning;left.append(name,meaning);tag.textContent=label;b.append(left,tag);b.onclick=()=>{if(dialog.open)dialog.close();openWord(w.id||w.word);};return b;}
  function renderRoster(){const groups=F.roster(rosterData());text('fc-roster-scope',scope);text('fc-roster-known','另有自认熟悉（未验证）：'+groups.known.length+' 词');$('fc-roster-known').hidden=!groups.known.length;for(const name of ['starter','rotation','academy'])text('fc-roster-'+name,groups[name].length);for(const b of $('fc-club-panel').querySelectorAll('[data-fc-roster]'))b.setAttribute('aria-pressed',String(b.dataset.fcRoster===rosterTab));text('fc-roster-desc',descriptions[rosterTab]);const rows=groups[rosterTab],list=$('fc-roster-list');list.replaceChildren();for(const w of rows.slice(0,rosterLimit))list.append(wordRow(w,w.due?'待复习':w.failed?'待巩固':w.tier||'词汇'));if(!rows.length)list.textContent=rosterTab==='starter'?'尚无达到主力证据条件的词。':'暂无词汇';$('fc-roster-more').hidden=rows.length<=rosterLimit;}
  function renderXI(t){const {words=[],key}=rosterData(),rows=F.seasonXI(t.matches,words,key),list=$('fc-xi-list');text('fc-xi-count',rows.length+'/11');list.replaceChildren();if(!rows.length){list.textContent='完成有延迟回忆证据的比赛后，自动选出代表词。';return;}const pitch=document.createElement('div');pitch.className='fc-lineup';pitch.setAttribute('aria-label','赛季代表词阵型，4–3–3');for(const line of F.lineup(rows)){const group=document.createElement('div');group.className='fc-lineup-row';for(const w of line){const node=document.createElement(w?'button':'span');node.className='fc-lineup-slot'+(w?' is-word':'');if(w){node.type='button';const badge=document.createElement('span'),label=document.createElement('strong');badge.textContent=w.recovered?'✦':w.tier||'W';label.textContent=w.word;node.append(badge,label);node.setAttribute('aria-label',w.word+' '+w.meaning);node.onclick=()=>{if(dialog.open)dialog.close();openWord(w.word);};}else{node.textContent='—';node.setAttribute('aria-hidden','true');}group.append(node);}pitch.append(group);}list.append(pitch);const note=document.createElement('small');note.className='fc-lineup-note';note.textContent='✦ 关键扑救 · 空位等待新的学习成果';list.append(note);}
  function renderReport(node,m,compact=false){node.replaceChildren();const r=F.report(m);if(!r)return;const summary=document.createElement('div');summary.className='fc-report-summary';for(const [label,value] of [['比分',`${r.home} : ${r.away}`],[m.path?.mode==='recruit'?'语篇任务':'新词',`${r.newWords}/${r.newTarget}`],['到期任务',`${r.reviews}/${r.reviewTarget}`]]){const cell=document.createElement('div'),b=document.createElement('b'),small=document.createElement('small');b.textContent=value;small.textContent=label;cell.append(b,small);summary.append(cell);}if(!compact)node.append(summary);if(m.path){const note=document.createElement('p');note.className='fc-report-quality';note.textContent=m.path.title+(m.pathResult?` · 词块首次提取 ${m.pathResult.correct}/${m.pathResult.total}`:' · 等待完成');node.append(note);}if(r.attempts&&!compact){const note=document.createElement('p');note.className='fc-report-quality';note.textContent=`独立延迟复习 ${r.correct}/${r.attempts} 项成功 · 关键扑救 ${r.saves} 次`;node.append(note);}if(!r.completeTimeline){const note=document.createElement('p');note.className='fc-report-quality';note.textContent='部分早期记录没有事件顺序，以下仅展示已保存的里程碑。';node.append(note);}const list=document.createElement('ol');list.className='fc-timeline';const add=(title,sub,icon)=>{const li=document.createElement('li'),mark=document.createElement('span'),copy=document.createElement('div'),strong=document.createElement('strong'),small=document.createElement('small');mark.textContent=icon;mark.setAttribute('aria-hidden','true');strong.textContent=title;small.textContent=sub;copy.append(strong,small);li.append(mark,copy);list.append(li);};for(const e of r.timeline){const word=e.type==='save'?e.id.split(':').slice(1).join(':'):'';add(e.type==='goal'?'个人进球':e.type==='assist'?'助攻 · 球队进球':'关键扑救',`完成第 ${e.step} 项比赛任务${e.type==='save'&&e.id.startsWith('word:')?' · '+word:''}`,e.type==='save'?'✦':'●');}if(r.closed)add(r.points===3?'终场 · 获胜':r.points===1?'终场 · 平局':'终场 · 负',`${r.points} 个联赛积分`,'✓');else if(!r.timeline.length)add('比赛进行中','完成目标后自动生成战报','·');node.append(list);}
  function renderHonors(t){const rows=WordWorldCycle.honors(t),list=$('fc-honors');list.replaceChildren();text('fc-honor-count',rows.filter(a=>a.earned).length+'/'+rows.length+' 已获得');for(const [i,a] of rows.entries()){const item=document.createElement('article');item.className='ww-honor';item.dataset.earned=String(a.earned);const icon=document.createElement('span');icon.className='ww-medal';icon.textContent=['Ⅰ','Ⅴ','Ⅴ','Ⅲ','Ⅶ','↑'][i];icon.setAttribute('aria-hidden','true');const title=document.createElement('strong'),detail=document.createElement('small'),count=document.createElement('b');title.textContent=a.title;detail.textContent=a.desc;count.textContent=a.earned?'已获得':Math.min(a.count,a.target)+' / '+a.target;item.append(icon,title,detail,count);list.append(item);}}
  function renderClub(t){const a=F.playerProfile(analysis());text('fc-card-division',t.nextDivision);text('fc-card-core',a.core.total?`${a.core.studied}/${a.core.total}`:'—');text('fc-card-core-note','已开始学习 · 非掌握率');for(const [id,m,label] of [['recall',a.recall,'自评'],['usage',a.usage,'客观作答']]){text('fc-card-'+id,m.total>=5?Math.round(100*m.correct/m.total)+'%':m.total?'样本较少':'待复测');text('fc-card-'+id+'-note',`${label} · ${m.correct}/${m.total} 项`);}text('fc-card-scope',scope+' · 最近30天独立延迟复测（至少24小时）');text('fc-career-goals',t.career.goals);text('fc-career-assists',t.career.assists);text('fc-career-saves',t.career.saves);}
  const appearance=window.WordWorldClubAppearance.mount({read,save,kit:F.kit,setKit:F.setKit});
  function myTab(which){if(which!=='collection')collection.dismissOpening();myMode=which;const club=['club','collection','career'].includes(which);$('my-root-title').hidden=which!=='overview';$('my-overview').hidden=which!=='overview';$('my-subpage').hidden=which==='overview';$('my-learning-workspace').hidden=which!=='learning';$('my-club-workspace').hidden=!club;$('my-settings-panel').hidden=which!=='settings';$('my-roadmap-panel').hidden=which!=='roadmap';$('my-subpage-title').textContent=which==='learning'?'学习分析':which==='settings'?'应用设置':which==='roadmap'?'备考计划':'我的俱乐部';for(const [id,mode] of [['my-team','club'],['my-collection','collection'],['my-career','career']])$(id).setAttribute('aria-pressed',String(mode===which));$('my-football-workspace').hidden=!['club','collection'].includes(which);$('fc-club-panel').hidden=which!=='club';$('fc-collection-panel').hidden=which!=='collection';$('record-football-panel').hidden=which!=='career';refresh();if(which==='learning')renderLearning();if(which==='roadmap'){editRoadmap(false);renderRoadmap();const panel=$('my-roadmap-panel');panel.classList.remove('roadmap-enter');void panel.offsetWidth;panel.classList.add('roadmap-enter');}document.getElementById('sheet-content').scrollTop=0;}
 function onNavigate(view){if(dialog.open)dialog.close();if(view!=='profile')collection.dismissOpening();else refresh();}
 function hub(s){const data=rosterData(),packs=C.packs(s.matches,data.words,data.key,window.WWPreviewSkills||[]),opened=new Set(s.openedPacks||[]),all=C.collection({state:{...data.state,football:s},packs,words:data.words,key:data.key,roster:F.roster(data)});text('fc-hub-packs',packs.filter(p=>!opened.has(p.id)).length);text('fc-hub-cards',all.length);text('fc-hub-starters',C.recommendedXI(all).length+'/11');text('fc-hub-status','个人词汇球队');}
  function refresh(){const s=read();if(F.settle(s,day()))save();const t=F.table(s,day()),m=t.active,v=m&&F.score(m);appearance.render();const tactic=F.tactic(m);$('fc-tactic').hidden=!(m);text('fc-formation',tactic.formation);text('fc-tactic-name',tactic.label);text('fc-tactic-note',tactic.note);text('fc-career-played',t.career.played);text('fc-career-points',t.career.points);text('fc-career-wdl',t.career.w+'/'+t.career.d+'/'+t.career.l);text('fc-career-goals',t.career.goals);text('fc-career-assists',t.career.assists);text('fc-career-saves',t.career.saves);if(!$('profile').hidden){hub(s);if(myMode==='club'){renderClub(t);renderRoster();}if(myMode==='collection')collection.render();}if(!$('profile').hidden&&myMode==='career'){renderXI(t);renderHonors(t);}
   text('fc-caption',m?m.closed?'今日比赛已结束 · '+v.points+' 分':'第 '+t.season+' 赛季 · 比赛进行中':'第 '+t.season+' 赛季 · 等待开球');text('fc-mini',m?`${v.home} : ${v.away}  ›`:'待开球 ›');$('fc-live').hidden=!(m);if(m){const max=m.newTarget+m.reviewTargets.length,done=m.newDone.length+m.reviewDone.length;$('fc-progress').style.width=(100*done/max)+'%';text('fc-mini-goal',m.newTarget?`${m.path?'语篇':'新词'} ${m.newDone.length}/${m.newTarget}`:'今日无新词目标');text('fc-mini-assist',m.reviewTargets.length?`复习 ${m.reviewDone.length}/${m.reviewTargets.length}`:'今日无复习目标');}
   const opponents=['词海联队','记忆竞技','语义城','核心流浪者','词根体育','搭配联盟','研途竞技'];const round=m?.closed&&(m.newDone.length||m.reviewDone.length)?Math.max(1,t.played):Math.min(7,t.played+1);text('fc-opponent',opponents[round-1]);text('fc-round',`第 ${t.season} 赛季 · 第 ${round} 场`);text('fc-status',m?m.closed?'终场':'进行中':'待开球');dialog.dataset.phase=!m?'ready':m.closed?'closed':'playing';
   text('fc-score',m?`${v.home} : ${v.away}`:'VS');text('fc-matchnote',m?m.closed?(v.points===3?'获胜 · '+v.points+' 分':v.points===1?'平局 · 1 分':'本场结束 · 0 分'):'继续正常背词，比分自动更新。':'开始下一组背词时自动开球。');$('fc-objectives').hidden=!m;for(const [id,target,done] of [['goal',m?.newTarget||0,m?.newDone.length||0],['assist',m?.reviewTargets.length||0,m?.reviewDone.length||0]]){$('fc-'+id+'-row').hidden=!target;text('fc-'+id+'-label',target&&done>=target?(id==='goal'?'已进球 · 球队 +1 球':'已助攻 · 球队 +1 球'):(id==='goal'?(m?.path?'完成语篇任务 · 1 球':'完成新词目标 · 1 球'):'完成到期任务 · 1 次助攻'));text('fc-'+id+'-value',done+' / '+target);
    $('fc-'+id+'-row').style.setProperty('--done',(target?Math.min(100,done*100/target):0)+'%');
   }
   $('fc-report').hidden=!(m);if(m)renderReport($('fc-report-content'),m,true);const moments=F.moments(m);$('fc-moments').hidden=!(m&&(moments.saves||moments.solid||moments.clean));text('fc-moment-title',moments.saves?`关键扑救 × ${moments.saves}`:moments.solid?'稳固防线':'零封对手');text('fc-moment-note',[moments.saves?'曾反复遗忘的知识，现已独立回忆成功':'',moments.solid?`稳固防线 · ${moments.correct}/${moments.attempts} 项延迟复习成功`:'',moments.clean?'本场虚拟比分零失球':''].filter(Boolean).join(' · '));
   text('fc-division',t.division);const completed=t.played===F.ROUND_COUNT;text('fc-promotion',completed?(t.nextDivision!==t.division?'赛季结束 · 晋级 '+t.nextDivision:'赛季结束 · 保留当前级别'):t.division==='冠军联赛'?'最高级别 · 保持节奏':t.points>=t.promotionTarget?'已达晋级分数 · 完成剩余比赛':`晋级还需 ${t.promotionTarget-t.points} 分 · 剩余 ${F.ROUND_COUNT-t.played} 场`);text('fc-learned',t.pathGroups?`${t.newWords}词 · ${t.pathGroups}组`:t.newWords);text('fc-reviewed',t.reviews);text('fc-saves',t.saves);const archive=$('fc-archive');archive.replaceChildren();for(const a of t.archive.slice().reverse()){const row=document.createElement('div');row.className='fc-archive-row';const left=document.createElement('div'),title=document.createElement('strong'),sub=document.createElement('small'),right=document.createElement('b');title.textContent=`S${a.season} · ${a.division}`;sub.textContent=`${a.w}胜 ${a.d}平 ${a.l}负 · ${a.newWords}新词 · ${a.reviews}复习`;right.textContent=a.points+' 分'+(a.promoted?' ↑':'');left.append(title,sub);row.append(left,right);archive.append(row);}if(!t.archive.length)archive.textContent='完成7场有效比赛后生成赛季档案。';
   text('fc-season','第 '+t.season+' 赛季');text('fc-points',t.points+' 分');text('fc-played',t.played+'/7');text('fc-wdl',t.w+' / '+t.d+' / '+t.l);text('fc-ga',t.gf+' : '+t.ga);text('fc-player',`已结算个人数据 · ${t.goals} 进球 · ${t.assists} 助攻`);const meter=$('fc-meter');meter.replaceChildren();for(let i=0;i<F.ROUND_COUNT;i++){const el=document.createElement('span'),match=t.matches[i],result=match?F.score(match).points:null;el.textContent=result===3?'胜':result===1?'平':result===0?'负':String(i+1);el.dataset.result=result===3?'W':result===1?'D':result===0?'L':'';meter.appendChild(el);}const history=$('fc-history');history.replaceChildren();for(const match of t.matches.slice().reverse()){const row=document.createElement('button');row.type='button';row.className='fc-history-row fc-history-button';row.setAttribute('aria-pressed',String(reportDay===match.day));row.onclick=()=>{reportDay=match.day;for(const b of history.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===row));$('fc-history-report').hidden=false;renderReport($('fc-history-report'),match);};const a=document.createElement('span'),b=document.createElement('strong'),r=F.score(match);a.textContent=match.day;b.textContent=`${r.home} : ${r.away} · ${r.points} 分`;row.appendChild(a);row.appendChild(b);history.appendChild(row);}if(!t.matches.length)history.textContent='还没有已结算的比赛。';const selected=t.matches.find(x=>x.day===reportDay);$('fc-history-report').hidden=!selected;if(selected)renderReport($('fc-history-report'),selected);text('fc-action',m?.closed?'返回学习':'开始学习');
  }
  function begin(){const s=read(),d=day();if(F.current(s,d))return;if(F.start(s,d,plan()))save();}
  function startLesson(){begin();const s=read(),m=F.current(s,day());closedAtStart=!!m?.closed;lessonStart=C.matchSnapshot(m,F);}
  function event(e){const quality=e.verified&&!e.fresh?F.reviewQuality(evidence(),e.kind,e.id,day()):null;if(F.record(read(),day(),{...e,quality}))save();}
  function feedback(){const s=read(),m=F.current(s,day());if(!m||closedAtStart)return '';const v=F.score(m),q=F.moments(m);return v.complete?`终场 ${v.home} : ${v.away} · 获胜 +3 分${q.saves?' · 关键扑救':''}`:`比赛进行中 · ${v.home} : ${v.away}${v.goal?' · 已进球':''}${v.assist?' · 已助攻':''}`;}
  $('fc-report').addEventListener('toggle',()=>{if($('fc-report').open)renderReport($('fc-report-content'),F.current(read(),day()),true);});for(const [id,mode] of [['my-learning','learning'],['my-club','club'],['my-team','club'],['my-collection','collection'],['my-career','career'],['my-settings','settings'],['my-roadmap','roadmap']])$(id).onclick=()=>{roadmapOrigin='profile';myTab(mode);};$('my-back').onclick=()=>{const home=myMode==='roadmap'&&roadmapOrigin==='today';myTab('overview');if(home)navigate('today');};$('roadmap-home').onclick=()=>{roadmapOrigin='today';navigate('profile');myTab('roadmap');};for(const b of $('fc-club-panel').querySelectorAll('[data-fc-roster]'))b.onclick=()=>{rosterTab=b.dataset.fcRoster;rosterLimit=5;renderRoster();};$('fc-roster-more').onclick=()=>{rosterLimit+=10;renderRoster();};$('fc-open').onclick=()=>{refresh();if(!dialog.open)dialog.showModal();};$('fc-close').onclick=()=>dialog.close();$('fc-action').onclick=()=>{dialog.close();study();};for(const b of $('profile').querySelectorAll('[data-hub]'))b.onclick=()=>{myTab('collection');collection.showTab(b.dataset.hub);};function highlight(){const s=read();return C.matchHighlight(lessonStart,C.matchSnapshot(F.current(s,day()),F),s.openedPacks);}function openRewards(){if(dialog.open)dialog.close();navigate('profile');myTab('collection');collection.showPacks();}return {refresh,begin,startLesson,event,feedback,highlight,openRewards,onNavigate,overview:()=>myTab('overview')};
 }
 window.WordWorldFootballUI={mount};
})();

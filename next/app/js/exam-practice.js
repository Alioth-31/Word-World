/* Original constrained retrieval tasks. The third sentence is reserved for transfer, never used in practice. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldExamPractice=api;})(typeof window==='undefined'?null:window,function(){
 'use strict';
 const DAY=86400000;
 // [word, target expression, Chinese cue, three independent prompts, three exact target answers]
 const outputRows=[
 ['address','address a problem','处理、应对问题',['The new policy aims to ___ the housing shortage.','Researchers must ___ the limitations of their method.','The report fails to ___ the concerns of local residents.'],['address','address','address']],
 ['account','account for','解释原因；占比例',['Several factors ___ the decline in sales.','The model cannot ___ this unexpected result.','Small firms ___ most new jobs in the region.'],['account for','account for','account for']],
 ['issue','issue a warning','发布、发出',['The agency will ___ a warning if the risk increases.','The government plans to ___ new guidelines next month.','The court may ___ an order to protect the site.'],['issue','issue','issue']],
 ['substantial','substantial savings','相当可观的、大量的',['The new process could lead to ___ savings.','The study required a ___ investment of time.','There was a ___ reduction in energy consumption.'],['substantial','substantial','substantial']],
 ['assume','assume responsibility','承担责任或角色',['Managers must ___ responsibility for their decisions.','The new director will ___ office in July.','Local councils may have to ___ responsibility for the service.'],['assume','assume','assume']],
 ['attribute','attribute A to B','把A归因于B',['They ___ the improvement ___ better training.','The authors ___ the decline ___ rising costs.','Some researchers ___ the change ___ shifts in consumer demand.'],['attribute; to','attribute; to','attribute; to']],
 ['subject','be subject to','受……制约；须经',['The proposal is ___ approval.','All prices are ___ change.','Access to the archives is ___ certain restrictions.'],['subject to','subject to','subject to']],
 ['conduct','conduct research','开展研究、调查或实验',['The team plans to ___ a survey of commuters.','The scientists will ___ an experiment next week.','The institute was established to ___ research into climate change.'],['conduct','conduct','conduct']],
 ['benefit','benefit from','从……获益',['Students may ___ regular feedback.','Small businesses ___ access to credit.','Rural communities could ___ improved transport links.'],['benefit from','benefit from','benefit from']],
 ['claim','claim compensation','要求赔偿',['Residents may ___ compensation for their losses.','Passengers can ___ a refund under certain conditions.','The law allows workers to ___ compensation for injuries.'],['claim','claim','claim']],
 ['charge','in charge of','负责、主管',['She is ___ the project.','Who is ___ recruitment?','A local agency is ___ maintaining the facilities.'],['in charge of','in charge of','in charge of']],
 ['decline','decline an offer','婉拒',['She decided to ___ the offer of promotion.','He had to ___ the invitation because of work.','The organization may ___ requests for further funding.'],['decline','decline','decline']],
 ['approach','an approach to doing','做……的方法',['We need a new ___ solving the problem.','Their ___ teaching relies on discussion.','The report proposes a different ___ reducing waste.'],['approach to','approach to','approach to']],
 ['evidence','evidence to support a claim','证据（不可数名词）',['There is little ___ to support the claim.','The investigators found no ___ of fraud.','More ___ is needed before drawing a conclusion.'],['evidence','evidence','evidence']],
 ['maintain','maintain that','坚持认为、主张',['The authors ___ that the method is reliable.','Critics ___ that the policy will increase inequality.','Some economists ___ that the benefits outweigh the costs.'],['maintain','maintain','maintain']],
 ['significant','a significant difference','显著的、重要的',['The findings reveal a ___ difference between the groups.','The reform could have a ___ impact on employment.','The experiment produced a statistically ___ result.'],['significant','significant','significant']],
 ['context','in the context of','在……背景下',['The decision must be understood ___ the crisis.','We should examine the findings ___ earlier research.','The policy is best interpreted ___ demographic change.'],['in the context of','in the context of','in the context of']],
 ['obtain','obtain permission','获得、取得',['Researchers must ___ permission before using the data.','Applicants should ___ approval from the department.','The team hopes to ___ reliable estimates of costs.'],['obtain','obtain','obtain']],
 ['contribute','contribute to','促成、导致（部分原因）',['Poor lighting may ___ accidents.','Several factors ___ rising demand.','Inadequate training can ___ costly mistakes.'],['contribute to','contribute to','contribute to']],
 ['interpret','interpret A as B','将A理解为B',['Some readers ___ the statement ___ criticism.','The authors ___ the result ___ evidence of bias.','Observers may ___ the change ___ a sign of progress.'],['interpret; as','interpret; as','interpret; as']],
 ['object','object to doing','反对做……',['Residents ___ building a new road.','Some teachers ___ introducing the system.','The group may ___ using personal data in this way.'],['object to','object to','object to']],
 ['view','view A as B','将A看作B',['Many people ___ education ___ an investment.','Researchers ___ the result ___ preliminary evidence.','The public may ___ the decision ___ a threat to privacy.'],['view; as','view; as','view; as']],
 ['fine','pay a fine','罚款（名词）',['Drivers who break the rule must pay a ___.','The company received a heavy ___ for pollution.','Failure to comply may result in a substantial ___.'],['fine','fine','fine']],
 ['rate','rate A as B','将A评为B',['In last month’s survey, participants ___ the service ___ satisfactory.','In yesterday’s survey, users ___ the product ___ reliable.','During last year’s review, independent experts ___ the evidence ___ weak.'],['rated; as','rated; as','rated; as']],
 ['concern','a growing concern','令人担忧的事',['Data security is a major ___ for businesses.','Air pollution remains a growing ___ in urban areas.','The cost of housing has become a pressing ___ for young adults.'],['concern','concern','concern']],
 ['appeal','appeal against a decision','对……提起上诉',['Last week, the company ___ the ruling.','The defendant decided to ___ the sentence.','Residents can ___ the planning decision.'],['appealed against','appeal against','appeal against']],
 ['figure','figure out','弄清、想明白',['We need to ___ why the system failed.','The team must ___ how to reduce the cost.','Researchers are trying to ___ what caused the discrepancy.'],['figure out','figure out','figure out']],
 ['impose','impose restrictions on','对……施加限制',['Last summer, the government ___ restrictions ___ water use.','New rules ___ a duty ___ employers.','The authorities may ___ limits ___ vehicle emissions.'],['imposed; on','impose; on','impose; on']],
 ['extend','extend the deadline','延长、扩大',['The university agreed to ___ the deadline.','The council plans to ___ the service to rural areas.','The organization may ___ the programme for another year.'],['extend','extend','extend']],
 ['reflect','reflect on','认真反思',['Students were asked to ___ their experiences.','Managers should ___ their previous decisions.','The findings invite us to ___ our assumptions.'],['reflect on','reflect on','reflect on']],
 ['engage','engage in','参与',['Citizens should ___ public debate.','Students are encouraged to ___ independent research.','The programme helps young people ___ community activities.'],['engage in','engage in','engage in']],
 ['observe','observe the rules','遵守、遵循',['All visitors must ___ the safety rules.','Researchers are expected to ___ ethical standards.','Drivers should ___ the regulations even on quiet roads.'],['observe','observe','observe']],
 ['bear','bear the cost','承担、承受',['Consumers may have to ___ the extra cost.','Local authorities will ___ much of the financial burden.','Future generations could ___ the consequences of these decisions.'],['bear','bear','bear']],
 ['appreciate','appreciate the complexity','充分认识、理解',['We need to ___ the complexity of the problem.','It is important to ___ the difficulties faced by small firms.','Readers must ___ the distinction between correlation and causation.'],['appreciate','appreciate','appreciate']],
 ['hold','hold the view that','持有某种观点',['Some economists ___ the view that prices will rise.','Many researchers ___ the opinion that further testing is necessary.','Critics ___ the view that the reform is premature.'],['hold','hold','hold']],
 ['draw','draw a conclusion','得出结论',['It is too early to ___ a firm conclusion.','We cannot ___ general conclusions from one case.','The authors caution against trying to ___ conclusions from limited data.'],['draw','draw','draw']]
 ];
 const formRows=[
 ['attribute','attribution','名词形式：归因',['The ___ of the decline to one factor is questionable.','The study challenges the ___ of success to luck.','The ___ of responsibility remains disputed.']],
 ['significant','significantly','副词形式：显著地',['The costs have increased ___.','The two groups differ ___ in age.','The new method performed ___ better.']],
 ['contribute','contribution','名词单数：贡献',['Education makes an important ___ to growth.','The paper makes a valuable ___ to the debate.','Her ___ to the project was widely recognized.']],
 ['interpret','interpretation','名词单数：解读',['This is a possible ___ of the data.','The court rejected that ___ of the law.','The findings support an alternative ___ of the event.']],
 ['benefit','beneficial','形容词：有益的',['Regular exercise is ___ to health.','The change could be ___ to small firms.','The treatment had a ___ effect on patients.']],
 ['assume','assumption','名词单数：假设',['The model rests on a questionable ___.','Their conclusion depends on a key ___.','The experiment was designed to test this ___.']],
 ['evidence','evident','形容词：明显的',['The difference was clearly ___.','It became ___ that the plan would fail.','The limitations are ___ from the results.']],
 ['reflect','reflection','名词单数：反思或反映',['The report encourages critical ___ on practice.','The decision is a ___ of changing priorities.','The article invites careful ___ on the evidence.']],
 ['extend','extension','名词单数：延长、扩展',['The team requested an ___ of the deadline.','The ___ of the service was approved.','The project received a six-month ___.']],
 ['observe','observation','名词单数：观察',['The hypothesis arose from a simple ___.','The report includes an important ___ about behaviour.','The conclusion was based on a single ___.']],
 ['maintain','maintenance','名词：维护',['Regular ___ reduces equipment failures.','The building requires extensive ___.','The cost of road ___ has risen.']],
 ['appreciate','appreciation','名词：理解、认识',['A deeper ___ of the issue is needed.','The course develops an ___ of cultural differences.','The report shows a clear ___ of the risks.']]
 ];
 // Contextual meaning: plausible rival meanings rather than unrelated distractors.
 const senseRows=[
 ['account','比例与因果',['Digital services account for half of revenue.','These factors account for the variation between schools.','Local taxes account for a quarter of household spending.'],['占……的比例','解释……的原因','占……的比例'],['占……的比例','解释……的原因','考虑到……','记录……的账目']],
 ['subject','限制与受试者',['All applications are subject to independent review.','Each subject completed the same task.','The timetable is subject to further changes.'],['受……约束','受试者','受……约束'],['受……约束','受试者','学科','主题']],
 ['claim','主张与索赔',['The passengers filed a claim for compensation.','The study challenges the claim that larger classes improve learning.','The insurer refused to pay the claim.'],['索赔请求','主张','索赔请求'],['索赔请求','主张','研究结论','所有权']],
 ['decline','下降与拒绝',['The editor declined to publish the article.','Demand for the service declined sharply.','The expert declined an invitation to speak.'],['婉拒','下降','婉拒'],['婉拒','下降','撤回','推迟']],
 ['fine','罚款与精细',['The firm faced a fine for violating the law.','The method reveals fine differences in texture.','The council imposed a fine on the operator.'],['罚款','细微的','罚款'],['罚款','细微的','优良的','晴朗的']],
 ['appeal','吸引力与上诉',['The design has broad appeal among young consumers.','The defendant lodged an appeal against the verdict.','The campaign relies on the appeal of lower prices.'],['吸引力','上诉','吸引力'],['吸引力','上诉','呼吁','请求援助']],
 ['observe','观察与遵守',['All staff must observe the safety regulations.','Researchers observed a change in behaviour.','Visitors are required to observe local customs.'],['遵守','观察到','遵守'],['遵守','观察到','评论','庆祝']],
 ['bear','承担与相关性',['The company must bear the cost of repairs.','These findings bear directly on the question of fairness.','Taxpayers may bear the financial burden.'],['承担','与……有关','承担'],['承担','与……有关','携带','忍耐']],
 ['draw','得出与吸引',['The report draws a conclusion from the evidence.','The exhibition drew a large audience.','It is unsafe to draw a general conclusion from one example.'],['得出','吸引','得出'],['得出','吸引','绘制','提取']],
 ['rate','速度与评价',['The rate of population growth has fallen.','Users rated the service as poor.','The rate of recovery varied between groups.'],['速度或比率','评价','速度或比率'],['速度或比率','评价','价格','等级']],
 ['hold','认为与保持',['The researchers hold that the model is incomplete.','The container holds two litres of water.','Some critics hold that the proposal is unrealistic.'],['认为','容纳','认为'],['认为','容纳','举行','握住']],
 ['figure','数字与人物',['The latest figures show a rise in unemployment.','She became an influential figure in the movement.','Official figures indicate lower spending.'],['统计数字','人物','统计数字'],['统计数字','人物','图形','估计']]
 ];
 function typed(word,id,dimension,explanation,prompts,answers,cue){const questions=prompts.map((prompt,i)=>({prompt,answer:answers[i],cue:answers[i].includes(';')?cue+'（按空格顺序填写两项，用分号分隔）':cue,dimension}));return {id,word,skill:dimension==='form'?'spelling':'collocation',dimension,explanation,variants:questions.slice(0,2),transfer:questions[2]};}
 const bank=[...outputRows.map(([word,phrase,cue,prompts,answers])=>typed(word,'exam-output-'+word,'output',phrase+'：'+cue,prompts,answers,cue)),...formRows.map(([word,answer,cue,prompts])=>typed(word,'exam-form-'+word,'form',word+' → '+answer+'；'+cue,prompts,[answer,answer,answer],word+' · '+cue)),...senseRows.map(([word,cue,prompts,answers,options],j)=>{const questions=prompts.map((prompt,i)=>{const shift=(j+2*i)%options.length;const rotated=options.slice(shift).concat(options.slice(0,shift));return {prompt,options:rotated,correct:rotated.indexOf(answers[i]),cue:'选出目标词在句中的准确含义',dimension:'context'};});return {id:'exam-context-'+word,word,skill:'context',dimension:'context',explanation:word+'：'+cue+'。',variants:questions.slice(0,2),transfer:questions[2]};})];
 const lexical=typeof module==='object'&&module.exports?require('./lexical-depth.js'):window.WordWorldLexical;
 if(lexical)bank.push(...lexical.bank);
 const sentence=typeof module==='object'&&module.exports?require('./sentence-skills.js'):window.WordWorldSentenceSkills;
 if(sentence)bank.push(...sentence.bank);
 const labels={output:'搭配与主动输出',form:'词形变化',context:'语境义项',contrast:'近义与易混表达',family:'词族与构词',corpusUse:'语料重点用法',...sentence.labels};
 const normalize=x=>String(x??'').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ').replace(/\s*[;；]\s*/g,';');
 function check(q,response){return q.options?Number.isInteger(response)&&response===q.correct:!!normalize(response)&&normalize(response)===normalize(q.answer);}
 function ready(records,attempts,now=Date.now(),scope=bank){const done=new Set(attempts.map(e=>e.id));return scope.filter(i=>{const p=records[i.id],gap=now-Date.parse(p?.lastReviewed);return p?.lastRating==='good'&&Number.isSafeInteger(p.attempts)&&p.attempts>=1&&Number.isFinite(gap)&&gap>=DAY&&!done.has(i.id);}).sort((a,b)=>Date.parse(records[a.id].lastReviewed)-Date.parse(records[b.id].lastReviewed)||a.id.localeCompare(b.id));}
 function normalizeAttempts(raw){const known=new Set(bank.map(i=>i.id)),seen=new Set();return (Array.isArray(raw)?raw:[]).filter(e=>e&&known.has(e.id)&&typeof e.correct==='boolean'&&Number.isFinite(Date.parse(e.at))&&Number.isFinite(e.gapMs)&&e.gapMs>=DAY&&!seen.has(e.id)&&seen.add(e.id)).map(e=>({id:e.id,correct:e.correct,at:e.at,gapMs:e.gapMs}));}
 function metrics(records,evidence,attempts,scope=bank){return Object.entries(labels).map(([id,label])=>{const units=scope.filter(i=>i.dimension===id),ids=new Set(units.map(i=>i.id)),latest=new Map();for(const e of evidence)if(e.kind==='ability'&&ids.has(e.id)&&e.delayed&&e.gapMs>=DAY)latest.set(e.id,e);const tested=attempts.filter(e=>ids.has(e.id));return {id,label,total:units.length,started:units.filter(i=>records[i.id]).length,delayed:latest.size,correct:[...latest.values()].filter(e=>e.correct).length,tested:tested.length,transferCorrect:tested.filter(e=>e.correct).length};});}
 return {bank,labels,check,ready,normalizeAttempts,metrics,DAY};
});

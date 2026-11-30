/* Original exam-oriented sentence tasks. Each unit has distinct practice and reserved variants. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldSentenceSkills=api;})(typeof window==='undefined'?null:window,function(){
'use strict';
const rows=[
 ['syntax','claim','同位语从句与谓语识别','that 从句解释 claim 的内容；不要把从句谓语当作主句谓语。',[
 ['The claim that online courses benefit all students remains difficult to substantiate.','主句谓语是哪一部分？','remains','benefit','substantiate','that online courses','The claim | remains difficult to substantiate.','that online courses benefit all students 是 claim 的内容；主句说这个主张仍难以证实。'],
 ['The claim that the reform has reduced costs deserves closer examination.','主句谓语是哪一部分？','deserves','has reduced','examination','the reform','The claim | deserves closer examination.','that 引导同位语从句；主句评价该主张值得仔细研究。'],
 ['The claim that the survey reflects public opinion rests on a questionable assumption.','主句谓语是哪一部分？','rests','reflects','questionable','survey','The claim | rests on a questionable assumption.','reflects 是从句谓语；主句说这一主张建立在有疑问的假设上。']]],
 ['syntax','maintain','插入成分与主谓分离','先定位限定动词，再排除插入的非限定成分。',[
 ['The researchers, despite substantial evidence to the contrary, maintain that the treatment is safe.','谁坚持什么？','研究者坚持治疗方法是安全的','证据坚持治疗方法是安全的','研究者认为证据充分','治疗方法反对研究者','The researchers | maintain | that the treatment is safe.','despite 短语是让步状语，不改变主干。'],
 ['The authors, aware of the limitations of their sample, maintain that the results are useful.','主句表达什么？','作者坚持结果有用','样本认为结果有用','作者认为样本没有局限','结果证明作者没有偏差','The authors | maintain | that the results are useful.','aware of... 是补充说明作者状态的成分。'],
 ['The experts, confronted with conflicting estimates, maintain that further research is needed.','主句表达什么？','专家坚持需要进一步研究','相互冲突的估计证明不需研究','专家已经完成进一步研究','研究需要相互冲突的估计','The experts | maintain | that further research is needed.','confronted with... 是补充说明；that 从句是 maintain 的宾语。']]],
 ['syntax','subject','过去分词修饰与被动限制','subject to 作形容词短语，表示受约束；注意它修饰的对象。',[
 ['The proposals submitted last month are subject to review by an independent committee.','哪些对象需要审查？','上月提交的提案','独立委员会','上个月','所有已经批准的项目','The proposals [submitted last month] | are subject to review.','submitted last month 是 proposals 的后置修饰；by an independent committee 修饰 review。'],
 ['The data collected during the trial are subject to strict confidentiality rules.','保密规则约束什么？','试验期间收集的数据','整个试验已经被取消','规则制定者','所有公众信息','The data [collected during the trial] | are subject to strict confidentiality rules.','collected 是过去分词，修饰 data；主干是 data are subject to rules。'],
 ['Applications received after the deadline are subject to additional checks.','哪些申请需要额外检查？','截止日期后收到的申请','截止日期前收到的所有申请','已经取消的申请','所有检查人员','Applications [received after the deadline] | are subject to additional checks.','received after the deadline 限定 applications 的范围，不是主句谓语。']]],
 ['syntax','attribute','关系从句中的归因结构','attribute A to B 中 A 是结果，B 是原因；注意关系代词的指代。',[
 ['The improvement, which the authors attribute to better training, was observed only in the second group.','作者认为改善源于什么？','更好的培训','第二组的存在','观察过程','作者本人','The improvement | was observed only in the second group.','which 指 improvement，是 attribute 的宾语；to better training 引出原因。'],
 ['The decline, which analysts attribute to weaker demand, continued throughout the year.','分析人员将什么归因于需求减弱？','下降','分析人员','整年','需求本身','The decline | continued throughout the year.','which 指 decline；weaker demand 是解释下降的原因。'],
 ['The discrepancy, which the team attributes to measurement noise, affects the final estimate.','团队认为差异由什么造成？','测量噪声','最终估计','研究团队','差异本身','The discrepancy | affects the final estimate.','which 指 discrepancy；attributes to 后是原因。']]],
 ['logic','evidence','让步与结论范围','although / while 可以承认事实，但主句通常给出作者的主要判断。',[
 ['Although the evidence suggests a link between sleep and learning, it does not establish a causal relationship.','可得出的结论是？','存在关联的证据，但因果关系未被确立','睡眠一定导致学习改善','两者完全无关','因果关系已经证实','Although A, | B.','让步承认关联；主句限制证据能支持的因果结论。'],
 ['While the evidence points to higher productivity, it remains unclear whether the benefits will persist.','作者保留的疑问是？','收益是否会持续','生产率完全没有提高','收益必然永久存在','研究没有任何证据','While A, | B.','前半句承认生产率提高的迹象；后半句保留长期效果的不确定性。'],
 ['Although the evidence is consistent with the hypothesis, alternative explanations cannot yet be ruled out.','作者的判断是？','证据与假设相符，但仍存在其他解释','假设已被证明是唯一解释','所有证据都反对假设','其他解释已经被排除','Although A, | B.','consistent with 不等于 proof；主句强调不能排除其他解释。']]],
 ['logic','contribute','部分因果与非充分条件','contribute to 表示促成，不能推出唯一原因或充分条件。',[
 ['Rising rents may contribute to the decline in small shops, but changes in consumer habits also matter.','哪项推论成立？','租金上涨可能是原因之一','租金上涨是唯一原因','消费者习惯无关','小店减少导致租金上涨','Rising rents may contribute to the decline | but other factors matter.','may 和 also 都限制因果强度。'],
 ['Lack of feedback contributes to poor performance, though it is not the only obstacle students face.','哪项推论成立？','缺乏反馈是影响表现的因素之一','增加反馈必然消除所有困难','学生没有其他困难','表现差必然造成缺乏反馈','Lack of feedback contributes to poor performance | though other obstacles exist.','contributes to 表示部分因果；though 引出限制。'],
 ['Limited access to transport can contribute to unemployment, particularly in rural areas, without being its sole cause.','哪项推论成立？','交通不足可能促成失业','交通是失业唯一原因','失业在农村必然不存在','失业必然导致交通不足','Limited access to transport can contribute to unemployment.','without being its sole cause 明确排除唯一原因。']]],
 ['logic','account','比例与因果区分','account for 既可表示占比，也可解释原因；宾语与上下文决定含义。',[
 ['Online sales account for a growing share of revenue, although the report cannot account for the recent decline in profits.','两处 account for 分别表示什么？','占比；解释原因','解释原因；占比','占比；占比','解释原因；解释原因','Online sales account for a share | the report cannot account for a decline.','share 表比例；decline 是需要解释的变化。'],
 ['Imported goods account for a third of sales, but this figure alone cannot account for the fall in domestic output.','两处 account for 分别表示什么？','占比；解释原因','解释原因；占比','占比；登记','登记；解释原因','Imported goods account for a third | the figure cannot account for the fall.','a third 指三分之一，fall 指待解释的下降。'],
 ['Part-time workers account for half the increase in employment, yet this does not fully account for the rise in wages.','两处 account for 分别表示什么？','占比；解释原因','解释原因；占比','解释原因；记录','考虑；占比','Part-time workers account for half | this does not account for the rise.','half 是数量份额；rise 是因果解释的对象。']]],
 ['logic','significant','统计显著与实际意义','统计显著不直接等于效果大或实际重要。',[
 ['The difference was statistically significant, but the improvement was too small to justify the cost of the new method.','作者认为？','差异显著，但改善不足以证明成本合理','新方法必然值得投入','差异没有统计显著性','成本已经下降','The difference was statistically significant | but the improvement was too small.','but 引出实际决策层面的限制。'],
 ['A statistically significant association was found, yet its practical importance remains uncertain.','作者认为？','关联显著，但实际意义仍不确定','关联必然具有重大实际价值','研究没有发现关联','实际意义已经确定','A significant association was found | yet its importance remains uncertain.','statistical significance 与 practical importance 是不同概念。'],
 ['The results were statistically significant, even though the estimated effect was modest.','哪项理解正确？','统计显著与较小效果可以同时成立','显著性证明效果很大','估计效果为零','结果没有显著性','The results were statistically significant | even though the effect was modest.','even though 表让步；modest 指效果大小有限。']]],
 ['cloze','approach','句法位置决定搭配','approach 作名词时常用 approach to doing；作动词可直接接宾语。',[
 ['Rather than relying on a single measure, the team adopted a different ___ evaluating performance.','用 approach 补全完整目标词块','approach to','approach','approach for','approaching to','the team | adopted | a different approach to evaluating performance.','approach to + 动名词。'],
 ['The report proposes a new ___ reducing the risks associated with the procedure.','用 approach 补全完整目标词块','approach to','approach of','approaching to','approach','The report | proposes | a new approach to reducing the risks.','to 是介词，不是动词不定式标志。'],
 ['The new policy reflects a more flexible ___ managing uncertain demand.','用 approach 补全完整目标词块','approach to','approach for','approach','approaching to','The new policy | reflects | a more flexible approach to managing demand.','approach 为名词，后接 to + 动名词。']]],
 ['cloze','object','介词与动名词结构','object to 的 to 是介词，后接名词或动名词。',[
 ['Last week, several residents ___ the construction of a new road, arguing that it would increase traffic.','用 object 补全目标表达','objected to','objected','objected at','objecting to','Several residents | objected to | the construction of a new road.','过去时；arguing that... 表示他们提出的理由。'],
 ['The committee may ___ the proposal if the costs exceed the original estimate.','用 object 补全目标表达','object to','object','object at','objected to','The committee | may object to | the proposal.','情态动词后用原形；to 引出反对对象。'],
 ['At last year’s meeting, some teachers ___ introducing the policy before its effects had been evaluated.','用 object 补全目标表达','objected to','objected for','objected','objecting to','Some teachers | objected to | introducing the policy.','had been evaluated 表明过去时间关系，objected to 后接 introducing。']]],
 ['cloze','benefit','及物与介词结构','benefit somebody 表示使某人获益；benefit from something 表示从某事获益。',[
 ['The scheme is designed to ___ workers who cannot afford private training.','填入 benefit 的目标形式','benefit','benefit from','benefiting','benefited','The scheme | is designed to benefit | workers.','workers 是受益对象；who 从句修饰 workers。'],
 ['Students who receive regular feedback may ___ the opportunity to correct errors.','填入 benefit 的目标词块','benefit from','benefit','benefited from','benefiting from','Students [who receive regular feedback] | may benefit from | the opportunity.','students 是获益者，opportunity 是来源。'],
 ['The revised timetable could ___ employees who need to combine work with childcare.','填入 benefit 的目标形式','benefit','benefit from','benefited','benefiting','The revised timetable | could benefit | employees.','employees 是受益对象；who 从句说明哪些员工。']]],
 ['cloze','interpret','宾语补足语结构','interpret A as B：将 A 理解为 B。',[
 ['Yesterday, some observers ___ the decision ___ a sign that the government was changing its priorities.','按空格顺序填入 interpret 的目标表达','interpreted; as','interpret; to','interpreted; for','interpreting; as','Some observers | interpreted the decision as a sign.','that 从句说明 sign 的内容；as 引出解读结果。'],
 ['Readers may ___ the phrase ___ a criticism, even if the author intended it as praise.','按空格顺序填入 interpret 的目标表达','interpret; as','interpreted; as','interpret; for','interpret; to','Readers | may interpret the phrase as a criticism.','even if 引出让步；情态动词后用原形。'],
 ['Last year, the researchers ___ the unexpected finding ___ evidence that the model needed revision.','按空格顺序填入 interpret 的目标表达','interpreted; as','interpreted; for','interpreting; as','interpret; to','The researchers | interpreted the finding as evidence.','that 从句说明 evidence 支持的命题。']]]
];
const labels={syntax:'长难句结构',logic:'逻辑与推论',cloze:'句法完形输出'};
const bank=rows.map(([dimension,word,title,explanation,variants],j)=>{const questions=variants.map(([prompt,cue,answer,...rest],i)=>{const [wrong1,wrong2,wrong3,structure,note]=rest;const base=[answer,wrong1,wrong2,wrong3],shift=(j+i)%4;const options=base.slice(shift).concat(base.slice(0,shift));return {prompt,cue,dimension, ...(dimension==='cloze'?{answer}:{options,correct:options.indexOf(answer)}),structure,note,explanation:structure+'\n'+note};});return {id:'sentence-'+dimension+'-'+word,word,skill:dimension==='cloze'?'collocation':'context',dimension,title,explanation,variants:questions.slice(0,2),transfer:questions[2]};});
// Each band uses first eligible observation per unit, not repeated attempts or a longitudinal survival curve.
const DAY=86400000;
function retention(evidence,now=Date.now()){
 const bands=[{id:'1–6天',min:1,max:7},{id:'7–29天',min:7,max:30},{id:'30天以上',min:30,max:Infinity}];
 return bands.map(b=>{const by={word:new Map(),ability:new Map()};for(const e of [...(evidence||[])].sort((a,c)=>Date.parse(a.at)-Date.parse(c.at))){const age=Number(e.gapMs)/DAY,t=Date.parse(e.at);if(!by[e.kind]||!e.delayed||e.assisted||e.first||!Number.isFinite(t)||t>now||!Number.isFinite(age)||age<b.min||age>=b.max||!e.id||by[e.kind].has(e.id))continue;const correct=e.kind==='word'?['hard','good','easy'].includes(e.result):e.correct===true;by[e.kind].set(e.id,correct);}const summarize=m=>({total:m.size,correct:[...m.values()].filter(Boolean).length});return {id:b.id,word:summarize(by.word),ability:summarize(by.ability)};});
}
function timings(history,today){const groups=['newWord','wordReview','newAbility','abilityReview','diagnostic'];return groups.map(kind=>{const rows=(history||[]).filter(e=>e.kind===kind&&e.day<=today&&Number.isFinite(e.seconds)&&e.seconds>=2&&e.seconds<=180).slice(-40).map(e=>e.seconds).sort((a,b)=>a-b),n=rows.length;return {kind,n,median:n?(rows[(n-1)>>1]+rows[n>>1])/2:null};});}
return {bank,labels,retention,timings};
});

/* Original held-out micro-passages. Reading evidence does not update productive recall. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldContextTransfer=api;})(typeof window==='undefined'?null:window,function(){
'use strict';
const DAY=86400000;
// Each row targets a trained comprehension skill, with two independently written contexts.
const rows=[
 ['exam-context-account', 'meaning', [
 ['A museum doubled its online ticket sales this year. These sales now account for nearly half of its total ticket revenue.','第二句说明了什么？','线上售票收入约占全部售票收入的一半','线上售票解释了所有收入变化','博物馆需要记录一半的账目','线上售票收入同比减少了一半','account for + 数量份额表示占比。'],
 ['Two clinics report similar patient numbers, but one spends much more on electricity. Neither building size nor opening hours accounts for the difference.','作者对开支差异作出了什么判断？','建筑大小和营业时间都无法解释差异','两家诊所的开支已经相等','营业时间占开支差异的一半','建筑大小已经被证明是唯一原因','account for + 待解释现象表示解释原因。']]],
 ['exam-context-subject','meaning',[
 ['The university has accepted the proposal in principle. Funding, however, is subject to an external audit before any money is released.','项目何时可以获得资金？','需经过外部审计后才能拨款','原则上通过就立即拨款','审计人员直接获得资金','资金已经永久取消','subject to 表示受条件约束。'],
 ['A laboratory recruited twenty volunteers. Each subject received the same instructions, but the time allowed for the task varied.','文中的 subject 指谁？','参与实验的志愿者','负责制定规则的研究人员','实验涉及的学科','实验任务的标题','subject 在实验语境中指受试者。']]],
 ['exam-context-decline','meaning',[
 ['The newspaper offered a scientist a regular column. She declined, explaining that her fieldwork would leave little time for writing.','这位科学家做了什么？','谢绝了撰写专栏的邀请','要求报社减少稿费','延迟完成已经接受的专栏','同意停止野外研究','decline 在接受邀请的语境中表示拒绝。'],
 ['The town introduced a cheaper bus pass last spring. Since then, the number of short car trips has declined steadily.','短途驾车出行数量发生了什么变化？','持续减少','持续增加','保持不变','受到行政禁止','数量作主语时 decline 表示下降。']]],
 ['exam-context-claim','meaning',[
 ['A storm damaged a shop’s roof. The owner submitted a claim to the insurer, together with photographs and a repair estimate.','店主提交材料的目的是什么？','向保险公司提出赔偿申请','公开发表研究主张','申请经营许可证','证明风暴没有造成损坏','保险语境中的 claim 指索赔请求。'],
 ['A report argues that shorter meetings improve productivity. Its central claim rests on data from only one company, so other workplaces may behave differently.','作者认为报告的主要观点有何局限？','支持该观点的数据范围较窄','报告已经证明所有公司都一样','报告要求保险赔偿','作者确认会议时间没有影响','claim 指主张；样本范围限制结论。']]],
 ['sentence-logic-evidence','logic',[
 ['A survey found that people who cycle to work report less stress. However, the researchers did not establish whether cycling itself caused the difference.','根据材料可以得出什么结论？','骑车通勤与较低压力存在关联，但因果未确定','骑车必然降低每个人的压力','压力一定决定是否骑车','调查没有发现任何关联','关联证据不能直接确立因果。'],
 ['The new library attracted more visitors after opening. Although attendance figures are encouraging, it is too early to tell whether the increase will last.','作者对增长持何态度？','肯定目前迹象，但对持续性保留判断','确认增长会一直持续','否定任何增长','认为图书馆应该关闭','although 引出的肯定不消除主句的限制。']]],
 ['sentence-logic-contribute','logic',[
 ['A coastal village has lost several businesses. The high cost of insurance may have contributed to the closures, alongside a fall in visitor numbers.','哪项判断符合原文？','保险成本可能是停业的原因之一','保险成本是唯一原因','游客数量与停业无关','停业一定造成保险成本上升','contribute to 表示部分原因，alongside 引出其他因素。'],
 ['Late deliveries became less frequent after a warehouse changed its packing process. The report notes that better road conditions also contributed to the improvement.','作者如何解释配送改善？','包装流程和道路条件可能共同作用','只要改善道路就一定消除延误','包装流程没有任何作用','配送改善导致道路条件好转','also contributed 明确存在多个因素。']]],
 ['sentence-logic-significant','logic',[
 ['A trial found a statistically significant improvement in battery life. In everyday use, however, the gain amounted to only two minutes, which buyers were unlikely to notice.','作者为何对结果的实用价值有所保留？','统计显著的改善幅度很小','试验没有发现统计显著差异','电池寿命减少了两分钟','买家都已经更换电池','统计显著性不能替代实际效应大小。'],
 ['An advertising experiment produced a statistically significant increase in sales. The additional revenue was smaller than the cost of the campaign.','下列哪项最符合材料？','销售效果有统计证据，但经济收益不足以覆盖成本','广告不存在统计效果','广告必然有利可图','成本已经低于新增收入','统计结论与成本收益判断是不同层次。']]],
 ['sentence-syntax-claim','syntax',[
 ['The claim that remote work reduces energy use has drawn criticism. Several studies omit the electricity consumed in employees’ homes.','第一句的主干谓语是什么？','has drawn','reduces','omit','consumed','that 从句解释 claim，主句谓语为 has drawn。'],
 ['The claim that larger farms are more efficient depends on how efficiency is measured. Labour costs and environmental effects can lead to different results.','第一句的主句表达什么？','这一主张取决于效率的衡量方式','大型农场必定效率更高','效率决定所有农场的规模','劳动成本已经不再重要','主干 The claim depends on...；that 从句说明主张内容。']]],
 ['sentence-syntax-subject','syntax',[
 ['The applications submitted without proof of residence are subject to further checks. Applicants who have supplied the document may proceed immediately.','哪些申请需要进一步审查？','未提交居住证明的申请','所有申请','已经提交证明的申请','审查人员的申请','submitted without... 后置修饰 applications。'],
 ['Data collected from sites near highways are subject to separate analysis. Measurements from quieter locations are included in the main report.','哪类数据被单独分析？','公路附近站点收集的数据','所有较安静地点的数据','主报告中所有数据','无法确定数据范围','collected from... 限定 data 的范围。']]],
 ['sentence-syntax-attribute','syntax',[
 ['The recent rise in attendance, which the director attributes to free admission, has put pressure on the museum’s staff. Additional volunteers are being recruited.','馆长把什么归因于免费入场？','参观人数增加','工作人员的压力直接增加','志愿者已经招募完成','博物馆的所有运营费用','which 指 the recent rise in attendance，是 attribute 的宾语。'],
 ['The decrease in water consumption, which officials attribute to new meters, continued through the summer. Rainfall remained below average.','官员认为新水表造成了什么变化？','用水量减少','降雨量减少','夏季延长','所有居民搬迁','关系从句中的 which 指 decrease in water consumption。']]]
];
const bank=rows.flatMap(([skill,dimension,variants],j)=>variants.map(([text,question,answer,b,c,d,explanation],i)=>{const base=[answer,b,c,d],shift=(j+i*2)%4,options=base.slice(shift).concat(base.slice(0,shift));return {id:'held-'+skill+'-'+(i+1),skill,dimension,variant:i,text,question,options,correct:options.indexOf(answer),explanation};}));
const byId=new Map(bank.map(q=>[q.id,q]));
function normalize(raw,now=Date.now()){const seen=new Set();return (Array.isArray(raw)?raw:[]).filter(e=>e&&byId.has(e.id)&&typeof e.correct==='boolean'&&Number.isFinite(Date.parse(e.at))&&Date.parse(e.at)<=now&&Number.isFinite(e.gapMs)&&e.gapMs>=DAY).sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)).filter(e=>!seen.has(e.id)&&seen.add(e.id)).map(({id,at,correct,gapMs})=>({id,at,correct,gapMs}));}
function ready(records,attempts,now=Date.now()){const done=new Map(normalize(attempts,now).map(e=>[e.id,e]));return bank.filter(q=>{const r=records[q.skill],last=Date.parse(r?.lastReviewed);if(done.has(q.id)||!['good','easy'].includes(r?.lastRating)||!(now-last>=DAY))return false;const first=done.get('held-'+q.skill+'-1');if(q.variant===0)return true;if(!first||now-Date.parse(first.at)<7*DAY)return false;return first.correct||last>Date.parse(first.at);}).sort((a,b)=>a.variant-b.variant||Date.parse(records[a.skill].lastReviewed)-Date.parse(records[b.skill].lastReviewed)||a.id.localeCompare(b.id));}
function planned({records,attempts,now=Date.now(),remaining,target,debt=0,unfinished=false,today,estimate=45}){const cost=Math.max(45,Number(estimate)||45),done=normalize(attempts,now).filter(e=>new Date(e.at).toLocaleDateString('sv-SE')===today).length,cap=Math.min(3,Math.max(1,Math.floor(target*.15/cost)));if(unfinished||remaining-debt<cost)return [];return ready(records,attempts,now).slice(0,Math.max(0,Math.min(cap-done,Math.floor((remaining-debt)/cost))));}
function submit(state,id,response,now=Date.now()){const q=ready(state.skills,state.contextTransfer,now).find(x=>x.id===id);if(!q||!Number.isInteger(response)||response< -1||response>=q.options.length)return null;const p=state.skills[q.skill],at=new Date(now).toISOString(),event={id,at,correct:response===q.correct,gapMs:now-Date.parse(p.lastReviewed)};state.contextTransfer=[...normalize(state.contextTransfer,now),event];if(!event.correct&&(!Number.isFinite(Date.parse(p.due))||Date.parse(p.due)>now))p.due=at;return event;}
function profile(attempts,now=Date.now()){const data=normalize(attempts,now);return ['meaning','syntax','logic'].map(id=>{const all=data.filter(e=>byId.get(e.id).dimension===id),first=all.filter(e=>byId.get(e.id).variant===0),follow=all.filter(e=>byId.get(e.id).variant===1);return {id,total:first.length,correct:first.filter(e=>e.correct).length,follow:follow.length,followCorrect:follow.filter(e=>e.correct).length};});}
return {bank,normalize,ready,planned,submit,profile,DAY};});

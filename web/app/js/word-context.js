/* Reading prompts and independent, original follow-up contexts for vocabulary lessons. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.WordWorldWordContext=api;
})(typeof window==='undefined'?null:window,function(){
 'use strict';
 const fold=text=>text.replace(/[‘’]/g,"'").replace(/[‐‑–—]/g,'-');
 const escape=text=>text.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&');

 function mark(text,term){
  if(typeof text!=='string'||typeof term!=='string'||!term.trim())return null;
  const expression=fold(term.trim()).split(/\s+/).map(escape).join('\\s+');
  const re=new RegExp('(^|[^a-z0-9])('+expression+')(?=$|[^a-z0-9])','i');
  const match=re.exec(fold(text));
  if(!match)return null;
  const start=match.index+match[1].length,end=start+match[2].length;
  return {before:text.slice(0,start),target:text.slice(start,end),after:text.slice(end)};
 }

 function passageSentence(text,term){
  const sentences=typeof Intl.Segmenter==='function'
   ? Array.from(new Intl.Segmenter('en',{granularity:'sentence'}).segment(text),item=>item.segment)
   : text.split(/(?<=[.!?])\s+/);
  for(const sentence of sentences){
   const cue=mark(sentence.trim(),term);
   if(cue)return cue;
  }
  return mark(text,term);
 }

 const firstClues={
  account:'the difference', address:'the underlying causes', appeal:'against the ruling',
  bear:'the extra cost', claim:'compensation for their losses', decline:'the offer of a promotion',
  draw:'a firm conclusion', issue:'a warning', maintain:'that the policy is effective',
  object:'to the plan', observe:'the safety rules', subject:'subject to approval'
 };

 function preview(word,focus){
  const base=word.word, stem=base.endsWith('e')?base.slice(0,-1):base;
  const forms=[base,base+'s',base+'es',stem+'ed',stem+'ing',base+'ed'];
  if(base.endsWith('y'))forms.push(base.slice(0,-1)+'ies',base.slice(0,-1)+'ied');
  const match=text=>forms.map(form=>mark(text,form)).find(Boolean);
  const withFocus=match(focus?.example);
  if(withFocus)return {
   cue:withFocus,meaning:focus.focus,translation:focus.translation,
   evidence:firstClues[base]||'',source:'原创学习例句'
  };
  const cue=match(word.example);
  return cue?{cue,meaning:'',translation:word.exampleZh||'',evidence:'',source:word.exampleSource||'词库例句'}:null;
 }

 const rows=[
  ['account','Subscriptions now account for 60 percent of the station’s income.','account for',
   ['解释收入变化','占收入的一部分','记录收入明细'],1,'60 percent of the station’s income','后接百分比和整体，说明订阅收入在总收入中的占比。','订阅收入现在占电台总收入的 60%。'],
  ['address','The report describes the leak but does not address how to keep the water clean.','address',
   ['解决或应对','写上收件地址','公开称呼某人'],0,'how to keep the water clean','宾语是一个待解决的问题，此处表示着手回应或处理。','报告描述了泄漏情况，却没有说明如何保持水质清洁。'],
  ['appeal','Bright colours and rounded handles appeal to younger shoppers.','appeal to',
   ['向年轻顾客求助','就年轻顾客的行为提起上诉','吸引年轻顾客'],2,'Bright colours and rounded handles','亮色和圆把手是商品特征，顾客是被这些特征吸引的人。','明亮的色彩和圆润的把手能吸引年轻顾客。'],
  ['bear','The warranty covers the part, but the owner must bear the labour costs.','bear',
   ['负担','忍受','携带'],0,'the labour costs','宾语是人工费用，前半句说明保修只包含配件。这里表示物主自行负担人工费。','保修涵盖配件费用，但物主必须自行承担人工费。'],
  ['claim','The article claims that sleep can improve attention, but the study included only ten people.','claims',
   ['索要赔偿','声称','领取福利'],1,'that sleep can improve attention','that 后提出一个可以用研究数据检验的说法。','文章声称睡眠能改善注意力，但这项研究只纳入了十个人。'],
  ['decline','After rents rose sharply, the number of small shops began to decline.','decline',
   ['婉拒','维持','减少'],2,'the number of small shops','主语是商店数量，前半句给出数量变化的背景。','租金大幅上涨后，小商店的数量开始减少。'],
  ['draw','Without comparing both routes, we cannot draw a conclusion about which is quicker.','draw',
   ['得出','绘制','抽取'],0,'a conclusion','draw 与 conclusion 搭配，表示根据资料或比较得出结论。','不比较这两条路线，我们就无法判断哪条更快。'],
  ['issue','After inspecting the bridge, the council issued an order closing it to traffic.','issued',
   ['讨论一个议题','发布一项命令','撤销一项命令'],1,'an order closing it to traffic','宾语是命令，主语有发布命令的职权，此处表示下达。','检查完这座桥后，市政委员会下令禁止车辆通行。'],
  ['maintain','Despite the latest survey, the mayor maintains that the project has broad public support.','maintains',
   ['维修公共设施','维持开支','坚持认为'],2,'that the project has broad public support','that 从句说明市长的观点，despite 表示面对调查结果时仍坚持这一观点。','尽管最新调查有不同发现，市长仍坚持认为该项目得到公众广泛支持。'],
  ['object','When the park announced a parking fee, several residents objected to paying it.','objected to',
   ['支持收费','反对付停车费','提出新的收费方案'],1,'paying it','object to 后接动名词，表示反对某件事。it 指代停车费。','公园宣布收取停车费时，几位居民反对缴费。'],
  ['observe','At the observatory, students used a telescope to observe the rings of Saturn.','observe',
   ['遵守','纪念','观察'],2,'used a telescope','动作借助望远镜完成，宾语是土星环。','在天文台，学生用望远镜观察土星环。'],
  ['subject','The study asked thirty volunteers to keep a diary. Each subject recorded their sleep every morning.','subject',
   ['实验参与者','课程主题','句子主语'],0,'thirty volunteers','第一句引入志愿者，第二句说明每名受试者承担的任务。','这项研究请 30 位志愿者写日记。每位受试者每天早晨记录自己的睡眠情况。'],
  ['benefit','Lower bus fares would benefit night-shift workers who cannot afford taxis home.','benefit',
   ['使……受益','依靠……维持','向……征费'],0,'cannot afford taxis home','夜班工人是动词的宾语。更低的票价能减轻他们回家的交通负担。','公交票价降低后，无力负担打车回家费用的夜班工人会从中受益。'],
  ['view','The city views empty shops as a chance to offer affordable space to local artists.','views',
   ['实地查看','暂时出租','把……视为'],2,'as a chance','as 引出的内容是市政府赋予空置店铺的意义，形成 view A as B 搭配。','市政府把空置店铺视为向本地艺术家提供平价空间的机会。'],
  ['concern','In the meeting, parents raised a concern about buses arriving after the school gates had closed.','concern',
   ['担忧','建议','承诺'],0,'after the school gates had closed','校门关了以后校车才到，这是家长提出的风险。','会上，家长担心校车到达时校门已经关了。'],
  ['evidence','Both samples contained the same rare dye, evidence that they came from one workshop.','evidence',
   ['证据','后果','假设'],0,'contained the same rare dye','共享同一种稀有染料这一观察结果，为同一来源的推断提供依据。','两份样本含有同一种罕见染料，这为它们来自同一家作坊提供了证据。'],
  ['hold','Some historians hold that the new railway sped up a decline that had already begun.','hold',
   ['记录','阻止','认为'],2,'that the new railway sped up a decline','that 从句提出历史学家的判断，hold 在这里引出观点。','一些历史学家认为，新铁路加速了已经开始的衰退。'],
  ['rate','Readers rated the guide as easy to follow, even when they knew little about the topic.','rated',
   ['推荐','评价','计算'],1,'as easy to follow','as 后的内容是读者对指南易懂程度的评价。','即使读者对这个主题了解很少，他们仍认为这份指南很容易读懂。'],
  ['approach','To reduce food waste, the canteen tried a new approach: serving smaller portions and offering free refills.','approach',
   ['做法','入口','进度'],0,'serving smaller portions and offering free refills','冒号后描述具体怎么做，说明 approach 指处理浪费问题的方法。','为减少食物浪费，食堂试了一种新做法：减少每份餐食的分量，并提供免费续添。'],
  ['significant','The new route produced a significant saving: the daily commute fell from an hour to twenty minutes.','significant',
   ['预期之外的','暂时的','幅度可观的'],2,'from an hour to twenty minutes','通勤时间缩短了 40 分钟，数字说明节省幅度很大。','新路线大幅节省了通勤时间，每天的通勤从一小时缩短到二十分钟。'],
  ['conduct','Before changing the timetable, the team conducted interviews with passengers at six stations.','conducted',
   ['整理','开展','取消'],1,'interviews with passengers at six stations','interviews 是团队开展的调研活动。','调整时刻表前，团队在六个车站采访了乘客。'],
  ['figure','We figured the restaurant would be quiet on a weekday, so we did not book a table.','figured',
   ['核实','以为','安排'],1,'so we did not book a table','没有订桌是根据对餐厅客流的预想作出的决定。','我们以为工作日餐厅客人不多，于是没有提前订桌。'],
  ['reflect','The rise in library visits may reflect longer opening hours rather than growing interest in reading.','reflect',
   ['延长','审视','反映'],2,'longer opening hours rather than growing interest in reading','访问量的变化可能反映开放时长的变化，句中比较了两种可能的原因。','图书馆来访量增加，反映的可能是开放时间延长，而不是人们对阅读更感兴趣了。'],
  ['assume','When the director went on leave, Maya assumed responsibility for signing the contracts.','assumed',
   ['假定','承担','推卸'],1,'responsibility for signing the contracts','宾语是签合同的职责，主管休假后玛雅接手了这项工作。','主管休假后，玛雅承担了签署合同的职责。'],
  ['charge','The museum used to be free, but it now charges visitors five pounds for admission.','charges',
   ['向……收费','指控','给……充电'],0,'five pounds for admission','金额和入场用途交代了收费项目，visitors 是付费对象。','博物馆以前免费开放，现在向游客收取五英镑的入场费。'],
  ['extend','The council extended the bus route by three kilometres so that it could serve the new hospital.','extended',
   ['提高班次','缩短路程','延长线路'],2,'by three kilometres','by 后接距离，说明变动体现在公交线路的长度。','市政委员会把公交线路延长了三公里，使它也能到达新医院。'],
  ['contribute','Poor lighting contributed to several falls on the steps, according to the safety report.','contributed to',
   ['防止','促成','记录'],1,'several falls on the steps','事故是结果，照明不良是促成事故的因素之一。','安全报告指出，照明不良是台阶上发生多起跌倒事故的原因之一。'],
  ['engage','To engage children during the tour, the guide asked them to solve a riddle in each room.','engage',
   ['让……投入其中','聘请','约见'],0,'solve a riddle in each room','导游设计了猜谜任务，目的是让孩子们在参观中保持兴趣并主动参与。','为了让孩子们投入参观，导游请他们在每个房间解一道谜。'],
  ['impose','During the drought, the town imposed a ban on watering private gardens.','imposed',
   ['解除','讨论','实行'],2,'a ban on watering private gardens','禁令是被施加的限制，干旱是实施限制的背景。','干旱期间，镇上实行了禁止给私人花园浇水的规定。'],
  ['fine','The stitch was so fine that it was almost invisible against the dark cloth.','fine',
   ['合适的','细小的','完整的'],1,'almost invisible against the dark cloth','so ... that 引出的结果是针脚几乎看不见，提示它很细小。','针脚细得几乎无法在深色布料上看出来。'],
  ['obtain','To obtain a copy of the report, send your request to the local planning office.','obtain',
   ['获取','核对','提交'],0,'send your request','先提交申请，再取得报告副本。a copy 指最终要拿到的东西。','如需获取报告副本，请向当地规划部门提交申请。'],
  ['substantial','The repair took up a substantial part of the budget, leaving little money for new equipment.','substantial',
   ['暂定的','平均的','相当大的'],2,'leaving little money for new equipment','修缮后买新设备的经费所剩无几，说明修缮占了预算中相当大的一部分。','修缮占去了预算中相当大的一部分，留给新设备的钱很少。'],
  ['appreciate','I did not appreciate how hard it was to organise the event until I had to run it myself.','appreciate',
   ['欣赏','充分认识到','感激'],1,'until I had to run it myself','亲自组织活动才体会到难度。how 从句交代所认识到的事情。','直到自己负责组织这场活动，我才体会到它有多难。'],
  ['context','Some viewers laughed at the remark, but in the context of a safety briefing it sounded out of place.','context',
   ['情境','段落','摘要'],0,'a safety briefing','安全简报是说话发生的场合，这个场合影响听众如何理解那句话。','有些观众听到那句话笑了，但放在安全简报的场合里，它听起来不合时宜。'],
  ['interpret','The coach interpreted the players’ silence as a sign that the instructions were unclear.','interpreted',
   ['翻译','打断','解读'],2,'as a sign that the instructions were unclear','as 后给出了教练赋予沉默的含义。','教练把队员的沉默解读为指令不够清楚的信号。'],
  ['attribute','The researchers attributed the drop in energy use to a winter that was warmer than usual.','attributed',
   ['归入同类','归因于','衡量'],1,'to a winter that was warmer than usual','to 后给出研究人员认定的原因，能耗下降是需要解释的结果。','研究人员把能耗下降归因于当年冬天比往年暖和。']
 ];
 const practice=Object.fromEntries(rows.map(([word,sentence,target,options,correct,evidence,explanation,translation])=>[
  word,{sentence,target,options,correct,evidence,explanation,translation}
 ]));

 return {mark,passageSentence,preview,practice};
});

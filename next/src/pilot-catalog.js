// Original examples, not copied exam text. Pilot data only; production reads its existing dictionary.
window.WWPreviewWords=[
['address','处理；地址；向……讲话','The report addresses a growing concern.','报告回应了日益引起关注的问题。'],
['account','叙述；账户；解释（account for）','Several factors account for the difference.','几个因素解释了这一差异。'],
['issue','问题；发行；发布','The agency issued a warning.','该机构发布了警告。'],
['substantial','大量的；实质性的','The change led to substantial savings.','这一改变带来了大量节省。'],
['assume','假定；承担','We cannot assume that all students have equal access.','我们不能假定所有学生都有平等的机会。'],
['attribute','把……归因于；属性','They attribute the increase to better public transport.','他们将这一增长归因于更好的公共交通。'],
['subject','主题；学科；受……制约','The proposal is subject to approval.','该提案须经批准。'],
['conduct','开展；行为；传导','The researchers conducted a survey.','研究人员开展了一项调查。'],
['benefit','益处；使受益','Many workers benefit from flexible hours.','许多员工从弹性工作时间中受益。'],
['claim','声称；主张；要求','The authors claim that the method is reliable.','作者声称该方法可靠。'],
['charge','收费；指控；负责','She is in charge of the project.','她负责这个项目。'],
['decline','下降；拒绝','The number of applicants declined.','申请人数下降了。'],
['approach','方法；接近','A different approach may be needed.','可能需要另一种方法。'],
['evidence','证据；依据','There is little evidence to support the claim.','几乎没有证据支持这一主张。'],
['maintain','维持；坚持认为','It is difficult to maintain the same level of service.','保持相同的服务水平很困难。'],
['significant','显著的；重要的','The findings suggest a significant difference.','研究结果表明存在显著差异。'],
['context','语境；背景','The meaning depends on the context.','含义取决于语境。'],
['obtain','获得','They obtained permission to use the data.','他们获得了使用数据的许可。'],
['contribute','贡献；促成','Several factors contribute to the problem.','几个因素促成了这一问题。'],
['interpret','解释；理解；口译','Readers may interpret the passage differently.','读者可能对这段文字有不同理解。'],
['object','物体；目标；反对','Some residents object to the plan.','一些居民反对这一计划。'],
['view','观点；看待','Many people view education as an investment.','许多人把教育视为一项投资。'],
['fine','精细的；优良的；罚款','The company was ordered to pay a fine.','该公司被责令支付罚款。'],
['rate','比率；速度；评价','The rate of growth has slowed.','增长速度放缓了。']
].map(([word,meaning,example,exampleZh])=>({word,meaning,example,exampleZh,exampleSource:'原创学习例句'}));
window.WWPreviewSkills=[
{id:'address-sense',word:'address',skill:'context',variants:[{prompt:'The report addresses a growing concern.',target:'addresses',options:['处理','寄送','计算'],correct:0},{prompt:'The committee must address the causes of the delay.',target:'address',options:['登记','处理','衡量'],correct:1}],explanation:'address a problem：处理问题。'},
{id:'account-collocation',word:'account',skill:'collocation',variants:[{prompt:'Several factors account ___ the difference.',options:['to','for','at'],correct:1},{prompt:'How do you account ___ the sudden increase?',options:['for','into','with'],correct:0}],explanation:'account for：解释原因。'},
{id:'issue-sense',word:'issue',skill:'context',variants:[{prompt:'The agency issued a warning.',target:'issued',options:['发布','解决','复印'],correct:0},{prompt:'The bank will issue new cards.',target:'issue',options:['检查','发行','取消'],correct:1}],explanation:'issue：发布、发行。'},
{id:'conduct-spelling',word:'conduct',skill:'spelling',variants:[{prompt:'开展调查：___ a survey（c 开头）',answer:'conduct'},{prompt:'实施实验：___ an experiment（c 开头）',answer:'conduct'}],explanation:'conduct research / a survey / an experiment。'}
];
// Exact metadata copied from the existing checkpoint cc152ef and exam1 asset ce0e9ac.
// 2010–2025 cloze, reading A and translation; count includes conservative form inference.
const wwExamMetadata=[
["address",695,"P0",830,202,6,3,7,560,"/əˈdres/"],["account",50,"P0",543,328,2,9,5,477,"/əˈkaunt/"],["issue",1,"P0",368,489,13,10,10,204,"/ˈɪʃuː/"],["substantial",673,"P0",2222,48,3,0,3,1248,"/səbˈstænʃl/"],["assume",259,"P0",1125,134,3,4,5,692,"/əˈsjuːm/"],["attribute",1476,"P1",1639,79,0,0,0,null,"/əˈtrɪbjuːt/"],["subject",1519,"P1",419,424,5,8,7,401,"/ˈsʌbdʒɪkt/; /səbˈdʒekt/"],["conduct",65,"P0",923,173,5,5,6,507,"/ˈkɒndʌkt/; /kənˈdʌkt/"],["benefit",15,"P0",301,604,10,13,12,204,"/ˈbenɪfɪt/"],["claim",69,"P0",582,305,7,16,9,204,"/kleɪm/"],["charge",317,"P0",844,197,2,5,4,692,"/tʃɑːdʒ/"],["decline",16,"P0",583,305,8,2,7,507,"/dɪˈklaɪn/"],["approach",42,"P0",642,273,10,3,9,401,"/əˈprəutʃ/"],["evidence",35,"P0",619,283,15,0,8,332,"/ˈevɪdəns/"],["maintain",102,"P0",751,226,3,3,4,790,"/meɪnˈteɪn/"],["significant",139,"P0",910,177,12,0,11,447,"/sɪɡˈnɪfɪkənt/"],["context",654,"P0",1309,110,1,0,1,2077,"/ˈkɒntekst/"],["obtain",378,"P0",1266,117,2,1,3,1248,"/əbˈteɪn/"],["contribute",99,"P0",727,235,2,4,6,790,"/kənˈtrɪbjuːt/"],["interpret",697,"P0",1354,104,1,0,1,2077,"/ɪnˈtɜːprɪt/"],["object",1363,"P1",850,195,5,8,5,401,"/ˈɒbdʒɪkt/; /əbˈdʒekt/"],["view",48,"P0",297,610,13,7,11,241,"/vjuː/"],["fine",1430,"P1",1312,110,2,2,2,1038,"/faɪn/"],["rate",38,"P0",330,553,10,4,7,363,"/reɪt/"]];

window.WWPreviewWords.push(...[{"word":"concern","meaning":"关心、涉及","example":"Privacy is a growing concern among users.","exampleZh":"隐私问题越来越令用户担忧。"},{"word":"appeal","meaning":"呼吁、吸引","example":"The company appealed against the ruling.","exampleZh":"公司对该裁决提起了上诉。"},{"word":"figure","meaning":"算计、人物、数字","example":"I figured that the plan would cost too much.","exampleZh":"我估计该计划成本会过高。"},{"word":"impose","meaning":"把……强加于","example":"The government imposed restrictions on water use.","exampleZh":"政府对用水施加了限制。"},{"word":"extend","meaning":"延伸、延展","example":"The university agreed to extend the deadline.","exampleZh":"大学同意延长截止日期。"},{"word":"reflect","meaning":"反射、反映、思考","example":"Students were asked to reflect on their experiences.","exampleZh":"学生被要求认真思考自己的经历。"},{"word":"engage","meaning":"吸引、使参加","example":"Citizens should be able to engage in public debate.","exampleZh":"公民应当能够参与公共讨论。"},{"word":"observe","meaning":"观察","example":"All visitors must observe the safety rules.","exampleZh":"所有访客都必须遵守安全规则。"},{"word":"bear","meaning":"携带、承受","example":"Consumers may have to bear the extra cost.","exampleZh":"消费者可能不得不承担额外成本。"},{"word":"appreciate","meaning":"欣赏、感激","example":"We need to appreciate the complexity of the problem.","exampleZh":"我们需要充分认识这个问题的复杂性。"},{"word":"hold","meaning":"握着、坚持","example":"Some economists hold the view that prices will rise.","exampleZh":"一些经济学家认为价格会上涨。"},{"word":"draw","meaning":"画画","example":"It is too early to draw a firm conclusion.","exampleZh":"现在下定论还为时过早。"}]);
wwExamMetadata.push(...[["concern",3,"P0",481,373,4,12,12,315,"/kənˈsɜːn/"],["appeal",51,"P0",992,157,2,4,4,790,"/əˈpiːl/"],["figure",77,"P0",687,254,2,7,8,560,"/ˈfɪɡə/"],["impose",84,"P0",1424,98,1,4,3,897,"/ɪmˈpəuz/"],["extend",200,"P0",1060,145,3,4,5,692,"/ɪkˈstend/"],["reflect",293,"P0",935,172,5,3,5,624,"/rɪˈflekt/"],["engage",319,"P0",848,196,3,3,5,790,"/ɪnˈɡeɪdʒ/"],["observe",339,"P0",1018,153,0,2,2,1573,"/əbˈzɜːv/"],["bear",977,"P0",580,306,1,0,1,2077,"/beə/"],["appreciate",1250,"P1",1705,74,0,1,1,2077,"/əˈpriːʃieɪt/"],["hold",2266,"P1",347,518,4,10,8,363,"/həʊld/"],["draw",2422,"P1",571,310,2,5,5,692,"/drɔː/"]]);
window.WWPreviewExam=new Map();
for(const [word,rank,level,frequencyRank,frequency,exact,inferred,years,examRank,phonetic] of wwExamMetadata){const w=window.WWPreviewWords.find(w=>w.word===word);Object.assign(w,{priority:{rank,level,frequencyRank},frequency,phonetic});window.WWPreviewExam.set(word,[word,exact,inferred,years,examRank]);}


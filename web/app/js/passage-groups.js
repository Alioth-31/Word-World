/* Passage-first vocabulary lessons. Exam references locate public papers; built-in material is original. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldPassageGroups=api;})(typeof window==='undefined'?null:window,function(){
'use strict';
const card=(term,meaning,example,base=term)=>({term,meaning,example,base});
const paperSources=Object.freeze({
 2024:{publisher:'中国教育在线 · 掌上考研',url:'https://kaoyan.eol.cn/shiti/yingyu/202312/t20231226_2551123.shtml'},
 2025:{publisher:'中国教育在线',url:'https://kaoyan.eol.cn/shiti/yingyu/202412/t20241226_2648402.shtml'},
 2026:{publisher:'掌上考研',url:'https://static.kaoyan.cn/file/question/2025/12/27/4644ae5c80a12b9a2135e54dc56c0724.pdf'}
});
const paperArchive=Object.freeze({publisher:'懒笔记',url:'https://english-exam.lazynote.cn/kaoyan/english-one/'});
const groups=[
 {id:'2025-t1-s2',label:'原创训练 · 教育',title:'戏剧教学与语言发展',text:'A rehearsal-based approach to classroom drama broadened pupils’ vocabulary, increased the complexity of their sentences, and strengthened cooperation as well as emotional literacy.',cards:[card('rehearsal','n. 排练','a rehearsal before the performance'),card('approach','n. 方法','an approach to solving a problem'),card('broadened','v. 扩大；拓宽（过去式）','The project broadened our experience.','broaden'),card('complexity','n. 复杂程度','the complexity of the task'),card('as well as','以及；也','Accuracy as well as speed matters.'),card('emotional literacy','情绪认知与表达能力','develop emotional literacy')],question:'What change is reported?',options:['The teaching method improved several aspects of language and emotional development.','The method reduced the complexity of children’s writing.','Emotional literacy was unrelated to the method.'],correct:0,explanation:'broadened、increased 和 strengthened 分别引出教学活动的不同影响；as well as 表示并列增加。',translation:'以排练为基础的课堂戏剧教学拓宽了学生的词汇量，增加了句子的复杂程度，并加强了合作能力及情绪认知与表达能力。'},
 {id:'2024-t2-s6',label:'原创训练 · 社会',title:'共同育儿与社会环境',text:'An infant born to a hunter-gatherer community may receive care from numerous caregivers; this contrasts starkly with the routines of many urban nursery settings.',cards:[card('infant','n. 婴儿','infant development'),card('born to','出生于（某家庭或社会）','a child born to a farming family'),card('hunter-gatherer','n./adj. 狩猎采集者；狩猎采集的','hunter-gatherer communities'),card('caregivers','n. 照料者（复数）','provide support for caregivers','caregiver'),card('contrasts starkly','形成鲜明对比（第三人称）','The outcome contrasts starkly with earlier findings.','contrast starkly'),card('nursery settings','托幼环境','staff in nursery settings')],question:'What does “this” refer to in the extract?',options:['The regulations in the UK.','The possibility of an infant receiving care from many people.','The age of the caregivers.'],correct:1,explanation:'分号后的 this 指代前面整个事实，而非某个单独名词。may 表示可能性。',translation:'出生于狩猎采集社区的婴儿可能由众多照料者照顾；这与许多城市托幼环境的日常安排形成鲜明对比。'},
 {id:'2025-t3-end',label:'原创训练 · 数字经济',title:'数字盗版与趋势判断',text:'Analysts expect digital piracy to plateau as markets mature, but stakeholders have reached no consensus as to when infringement might actually decline.',cards:[card('piracy','n. 盗版行为','combat online piracy'),card('plateau','v. 趋于稳定；进入平台期','Sales began to plateau.'),card('consensus','n. 共识','reach a consensus'),card('stakeholders','n. 利益相关者（复数）','consult relevant stakeholders','stakeholder'),card('as to','关于；至于','uncertainty as to the cause'),card('decline','v. 下降','The rate began to decline.')],question:'Which inference is supported by the extract?',options:['Stakeholders have agreed on the date piracy will fall.','A plateau means that piracy has already fallen.','There is no shared view about when piracy will start falling.'],correct:2,explanation:'plateau（趋稳）与 decline（下降）并不相同；no consensus 限定了结论，不能推断已经达成一致。',translation:'分析人员预计，随着市场成熟，数字盗版将趋于平稳，但利益相关者尚未就侵权行为何时真正下降达成共识。'}
];
// Keep the three legacy IDs and their existing questions, cards, and learning records.
groups[0].examReference={year:2025,textNumber:1};
groups[1].examReference={year:2024,textNumber:2};
groups[2].examReference={year:2025,textNumber:3};

groups.push(
 {
  id:'english1-2024-text1',examReference:{year:2024,textNumber:1},label:'原创训练 · 技术史',title:'廉价零件如何改变维修',
  text:'A bicycle workshop once had to order a special fitting whenever an old brake needed repair. A standard replacement rarely made the news, but mass production eventually brought its price within reach of neighborhood shops. The fitting became interchangeable across several bicycle models, so mechanics could keep a much smaller stock. The workshop owner argues that the resulting change in maintenance mattered more to his customers than any advance in racing technology. A modest innovation can have a broad impact when it removes a routine obstacle.',
  cards:[card('fitting','n. 配件','replace a worn fitting'),card('mass production','大规模生产','reduce costs through mass production'),card('within reach','能够买得起；能够获得','make repairs within reach of more riders','reach'),card('interchangeable','adj. 可互换的','interchangeable components'),card('maintenance','n. 保养；维护','routine equipment maintenance')],
  question:'Why could mechanics reduce the number of spare parts they stocked?',
  options:['A single type of replacement worked on different models.','Customers switched from ordinary bicycles to racing models.','Mechanics had more room for specialist equipment.','Production stopped for bicycles with older brake systems.'],
  correct:0,explanation:'interchangeable across several bicycle models 表示同一种配件可在多款车上互换使用。因此修理工能用更少种类的零件满足需要。',
  translation:'过去，这家自行车修理店每逢老式刹车需要维修，都得订购专用配件。一种标准替换件很少成为新闻，但大规模生产最终让社区修理店也能买得起它。这种配件可以在多款自行车上使用，因此修理工所需的库存大大减少。店主认为，由此带来的维修方式改变，对他的顾客来说比竞速技术的任何进步都更重要。一项不起眼的创新如果能消除日常障碍，也能产生广泛影响。'
 },
 {
  id:'english1-2024-text3',examReference:{year:2024,textNumber:3},label:'原创训练 · 技术与规则',title:'插画授权与模型训练',
  text:'A cooperative of illustrators agreed to let a laboratory train an image model on a catalogue of commissioned drawings. Each member could grant consent for individual works and withdraw future permission through a public register. The experiment showed that the laboratory could document its training data without disclosing private contracts. It left one dispute unresolved, however: revenue was paid into a common fund, while some members wanted compensation to reflect how often their work was used. Permission and payment, the cooperative found, required separate decisions.',
  cards:[card('commissioned','adj. 受委托创作的','a series of commissioned portraits','commission'),card('grant consent','给予同意；授权','grant consent for publication','consent'),card('withdraw','v. 撤回','withdraw permission to use a design'),card('disclosing','v. 披露（动名词）','without disclosing personal details','disclose'),card('compensation','n. 补偿；报酬','negotiate fair compensation')],
  question:'What remained unsettled after the experiment?',
  options:['Whether illustrators could grant permission for one drawing at a time.','Whether the laboratory could keep track of which works it trained on.','How the contributors should be paid for the use of their work.','How the cooperative could publish the members’ private contracts.'],
  correct:2,explanation:'unresolved 后的冒号引出支付争议：收入进了公共资金池，一些成员希望按作品使用情况支付。文本已说明授权与记录机制可行。',
  translation:'一家插画师合作社同意让实验室用一批受委托创作的作品训练图像模型。每位成员可以逐件授权，也可以通过公开登记撤回今后的使用许可。这个试验表明，实验室可以记录训练数据，同时不披露私下签订的合同。不过，试验留下了一个问题：收入被付入公用资金池，而一些成员希望报酬能体现其作品的使用频率。合作社发现，授权和支付需要分别决定。'
 },
 {
  id:'english1-2024-text4',examReference:{year:2024,textNumber:4},label:'原创训练 · 环境治理',title:'湿地的蓄洪价值',
  text:'Several shallow wetlands lie behind an embankment on the edge of a town. Because they have no visible outlet in summer, a proposed planning rule would let developers fill them without a permit. Yet when rivers rise, these depressions retain runoff that would otherwise reach streets and cellars. The town engineer suggested measuring each site’s storage capacity before choosing which areas to safeguard. Her objection was to using a map made in the dry season as the sole basis for deciding how much flood protection a site provides.',
  cards:[card('wetlands','n. 湿地（复数）','restore coastal wetlands','wetland'),card('outlet','n. 出水口','water flows through a narrow outlet'),card('permit','n. 许可证','apply for a building permit'),card('retain','v. 储存；留住','retain water after heavy rain'),card('runoff','n. 地表径流','reduce agricultural runoff')],
  question:'What is the engineer’s objection to the proposed rule?',
  options:['Its permit process requires developers to store too much water.','Its measurement of urban flood damage relies on too many records.','Its protections apply mainly to streets rather than to private homes.','Its dry-season criterion can overlook a site’s role during floods.'],
  correct:3,explanation:'无明显出水口是旱季现象。洪水来时湿地仍可蓄水，因此工程师反对把旱季地图当作唯一判断依据。',
  translation:'镇边一处堤坝后有几片浅湿地。由于它们在夏季没有可见的出水口，一项拟议的规划规则将允许开发商无需许可证便填平它们。但当河水上涨时，这些低洼地会留住本会冲向街道和地下室的地表径流。镇上的工程师建议，先测量每处湿地的蓄水能力，再决定保护哪些区域。她所反对的是只依据旱季绘制的地图，判断一处湿地能提供多少防洪保护。'
 },
 {
  id:'english1-2025-text2',examReference:{year:2025,textNumber:2},label:'原创训练 · 科研与环境',title:'如何衡量科研的用电成本',
  text:'A regional weather laboratory considered moving its most demanding simulations to a cheaper overnight schedule. The financial case looked attractive until engineers examined the electricity supply: on some nights, shifting the work would increase emissions because gas plants were meeting a greater share of demand. The engineers recommended assessing the carbon footprint of each run alongside what it could contribute to wildfire forecasting. Their proposal would retain the most valuable simulations while moving flexible tasks to hours with a cleaner supply.',
  cards:[card('simulations','n. 模拟（复数）','compare two climate simulations','simulation'),card('demand','n. 需求','electricity demand peaks in winter'),card('emissions','n. 排放（复数）','track carbon emissions','emission'),card('carbon footprint','碳足迹','estimate the carbon footprint of a flight'),card('retain','v. 保留','retain the most informative trials')],
  question:'Which plan follows the engineers’ recommendation?',
  options:['Cancel forecasting projects that need computers overnight.','Protect valuable runs and schedule movable work when electricity is cleaner.','Shift all tasks to cheaper hours because price is the best measure of emissions.','Choose run times using demand data alone and ignore the purpose of a simulation.'],
  correct:1,explanation:'alongside 表示同时考虑运行的碳足迹和预测价值。末句把这一原则变成做法：保留价值高的模拟，把时段可调的工作放在供电更清洁时完成。',
  translation:'一家地区气象实验室考虑把最耗电的模拟安排到电价较低的夜间。这个方案从成本上看颇具吸引力，直到工程师查看电力供应结构：有些夜晚，天然气电厂承担了更大比例的需求，改在那时运行反而会增加排放。工程师建议，同时考量每次运行的碳足迹及其对野火预报的贡献。按这个方案，最有价值的模拟会保留下来，可灵活调度的任务则移到用电更清洁的时段。'
 },
 {
  id:'english1-2025-text4',examReference:{year:2025,textNumber:4},label:'原创训练 · 数字保存',title:'留下备份之后',
  text:'A local theatre stored recordings of every production on two separate drives. When a researcher requested an early recording, both copies were intact, but no current player recognised the file format. The archive began to migrate selected recordings into formats with widely available specifications. Staff also kept a record of each conversion so that future researchers could distinguish alterations from features of the original recording. The theatre discovered that keeping more copies protects files against loss, while continued access depends on knowing how to interpret them.',
  cards:[card('intact','adj. 完好无损的','the original copy remained intact'),card('file format','文件格式','convert to a standard file format'),card('migrate','v. 迁移；转存','migrate records to a new system'),card('conversion','n. 转换','test the accuracy of each conversion'),card('alterations','n. 改动（复数）','review alterations to the original file','alteration')],
  question:'Why were the theatre’s two copies insufficient for the researcher?',
  options:['Both drives had lost the same recordings.','The theatre had lost track of which production was recorded.','The copies remained intact but could no longer be opened with available software.','The archive held only a description of the original recordings.'],
  correct:2,explanation:'完整副本解决文件丢失风险，但无法解决旧格式不可读的问题。迁移到有开放可查规格的格式，才能帮助保持访问。',
  translation:'一家地方剧院把每场演出都录了下来，分别存于两个硬盘。一名研究人员索取早期的一段录像时，两份文件都完好，但现在的播放器都无法识别这种格式。档案室开始把部分录像转存为技术规范更易查到的格式。工作人员也记录每次转换过程，好让未来的研究人员区分转换引起的改动和原录像本身的特征。剧院发现，多存副本能防止文件丢失，而能否继续访问它们取决于是否知道如何读取。'
 },
 {
  id:'english1-2026-text1',examReference:{year:2026,textNumber:1},label:'原创训练 · 遗传研究',title:'从遗存追踪家畜迁徙',
  text:'Archaeologists compared fragments of DNA from the remains of animals excavated near two ancient market towns. Many specimens shared a genetic signature with herds still raised hundreds of kilometers away. The researchers could trace the movement of some livestock, but the oldest sample was too damaged to establish where the lineage began. Their report treats a link between the two areas as plausible and calls for older samples from intermediate sites before making a stronger claim about domestication.',
  cards:[card('excavated','v. 发掘出来（过去分词）','tools excavated from an ancient settlement','excavate'),card('specimens','n. 样本（复数）','preserve bone specimens','specimen'),card('lineage','n. 谱系','establish the origin of a lineage'),card('plausible','adj. 看似可信的','offer a plausible explanation'),card('domestication','n. 驯化','evidence for early domestication')],
  question:'What does the report leave open?',
  options:['Where the lineage first originated.','Whether the team compared samples from two market towns.','Whether some modern herds have a matching genetic signature.','Which specimens showed evidence of long-distance movement.'],
  correct:0,explanation:'样本可支持部分家畜在地区间移动的判断，但最老的样本受损，研究者无法确定该谱系的最早起源。',
  translation:'考古学家比较了从两座古代集市附近发掘出的动物遗骸中的 DNA 片段。许多样本具有相同的遗传标记，这些标记也见于至今仍在数百公里外饲养的畜群。研究者能够追踪部分家畜的迁徙，但最古老的样本受损过重，无法据此确定该谱系源自何处。报告认为两地存在联系的解释说得通，并指出，需要从两地之间的遗址取得更早的样本，才能对驯化提出更有把握的判断。'
 },
 {
  id:'english1-2026-text2',examReference:{year:2026,textNumber:2},label:'原创训练 · 影视产业',title:'影视制作补贴与本地就业',
  text:'A coastal city offered production companies a rebate if they hired local crew members. Film bookings rose at first, but critics noted that most contracts lasted only a few weeks. The city then proposed a two-year training scheme tied to projects committed to returning for a second season. Its aim was to retain skilled workers between projects rather than attract as many productions as possible. Success would be measured in months of local employment, not simply in the number of films booked.',
  cards:[card('rebate','n. 返还款；补贴','offer a rebate on production costs'),card('crew members','剧组工作人员','hire experienced crew members','crew'),card('committed to','承诺要做……','a studio committed to training workers','commit'),card('retain','v. 留住','retain experienced staff'),card('employment','n. 就业','create stable local employment')],
  question:'How would the city judge the proposed scheme?',
  options:['By comparing the sizes of individual rebates.','By counting how long local workers stay employed.','By measuring the total number of training applications.','By counting all productions booked in the city.'],
  correct:1,explanation:'末句以 months of local employment 作为成功标准，反映招聘持续时间。单看预订数量可能忽略合同很短这一问题。',
  translation:'一座沿海城市向聘用本地剧组人员的制作公司提供返还补贴。起初影视项目的预订量增加了，但批评者指出，大多数合同只持续几周。于是，这座城市提出两年培训计划，并将其与承诺回来制作第二季的项目挂钩。其目标是让熟练人才在项目空窗期也能留在本地，而不是吸引尽可能多的制作项目。项目是否成功将以本地就业持续了多少个月来衡量，而不只是看预订了多少部影片。'
 },
 {
  id:'english1-2026-text3',examReference:{year:2026,textNumber:3},label:'原创训练 · 媒介与文化',title:'电台节目与偶然发现',
  text:'A public radio station used to place an unfamiliar recording between two popular ones. Some listeners later wrote that the unexpected encounter had led them to explore a genre they would never have chosen. When the station launched an on-demand service, it initially recommended only programmes similar to those a listener had already heard. A trial then reserved one slot for work outside the listener’s usual preferences. The aim was to preserve room for discovery without taking away control over what to hear next.',
  cards:[card('encounter','n. 偶遇；接触','an unexpected encounter with unfamiliar music'),card('genre','n. 类型；流派','explore a different musical genre'),card('on-demand','adj. 按需提供的','an on-demand audio service'),card('reserved','v. 留出（过去式）','reserved a slot for a new feature','reserve'),card('preferences','n. 偏好（复数）','reflect listeners’ preferences','preference')],
  question:'What was the purpose of reserving one slot outside listeners’ usual preferences?',
  options:['To force all listeners to hear the same programme.','To test whether subscribers preferred longer programmes.','To replace the on-demand service with a fixed schedule.','To help listeners discover unfamiliar work while keeping a choice.'],
  correct:3,explanation:'最后一句同时提到 discovery 和保留选择权。试验只留出一个推荐位置让人接触不熟悉的节目。',
  translation:'一家公共广播电台过去会在两段热门录音之间插播一段听众不熟悉的录音。一些听众后来写信说，这次意外接触促使他们探索自己原本绝不会主动选择的一种流派。电台推出点播服务时，起初只推荐与听众先前听过的节目相似的内容。后来一次试验留出了一个位置，用来推荐超出听众通常偏好的作品。目的是在保留听众下一步选择权的同时，也给偶然发现留出空间。'
 },
 {
  id:'english1-2026-text4',examReference:{year:2026,textNumber:4},label:'原创训练 · 生态与证据',title:'年轮提供了什么火情证据',
  text:'A team studying a dry woodland found that some old trees bore scars from several fires. The scars revealed how frequently the fires had passed through those stands, but they did not show that every blaze had been equally severe. To assess severity, the team combined tree-ring evidence with independent records of vegetation loss. The researchers cautioned that a long history of fire alone could not tell a forest manager which policies would work in a wetter woodland.',
  cards:[card('bore','v. 带有；留下痕迹（过去式）','The wood bore marks from old tools.','bear'),card('scars','n. 疤痕；痕迹（复数）','find scars on the tree trunk','scar'),card('blaze','n. 大火','report a blaze in the woodland'),card('severity','n. 严重程度','assess the severity of the damage'),card('vegetation','n. 植被','monitor changes in vegetation')],
  question:'Why did the team use records beyond the tree rings?',
  options:['A second source helped establish how severe the fires had been.','The old trees showed no traces of fires in the woodland.','The age of the trees could not be estimated from their rings.','The team wanted to test how the policies worked in a wetter area.'],
  correct:0,explanation:'火疤可以说明火灾出现的频率，却无法单独说明每次火灾有多严重。研究者因此结合植被损失记录评估严重程度。',
  translation:'一个研究干燥林地的团队发现，有些老树带有多次火灾留下的痕迹。火疤显示出火灾经过这些林区的频率，却不能说明每场火都同样严重。为评估严重程度，团队把年轮证据与独立记录的植被损失结合起来。研究人员提醒，即使知道一片林地的火灾历史很长，也无法凭这一点告诉森林管理者，哪些政策会在更湿润的林地奏效。'
 }
);
// Normalize typographical variants, never conflate different word forms in the output test.
const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[‐‑–—]/g,'-').trim().replace(/\s+/g,' ').replace(/[.!?。！？]+$/,'');
function check(c,input){return !!norm(input)&&(norm(input)===norm(c.term));}
function occurs(text,term){const escaped=norm(term).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return new RegExp('(^|[^a-z])'+escaped+'(?=$|[^a-z])','i').test(norm(text));}
function importGroup({title,text,terms,translation=''}){title=String(title||'').trim().slice(0,100);text=String(text||'').trim();if(!title||text.length<20||text.length>15000)throw Error('请填写题组名称和20—15000字符的英文原文。');const cards=String(terms||'').split(/\n/).filter(x=>x.trim()).map(line=>{const i=line.indexOf('|');if(i<1)throw Error('每行使用：英文词或词块 | 中文释义');const term=line.slice(0,i).trim(),meaning=line.slice(i+1).trim();if(!meaning||!occurs(text,term)||term.length>100||meaning.length>200)throw Error('请核对原文中的词形和释义：'+term);return card(term,meaning,'');});if(!cards.length||cards.length>16||new Set(cards.map(c=>norm(c.term))).size!==cards.length)throw Error('请输入1—16个不重复的原文词或词块。');return {id:'local-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),title,label:'自导入 · 本地语篇',text,cards,translation:String(translation).slice(0,15000),custom:true};}
const DAY=86400000;
function nextDue(round,success,now=Date.now()){return new Date(now+DAY*(success?[1,3,7,14,30][Math.min(Math.max(round,0),4)]:1)).toISOString();}
function cloze(text,term){const escaped=String(term).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return String(text).replace(new RegExp('(^|[^A-Za-z])('+escaped+')(?=$|[^A-Za-z])','gi'),(_,prefix)=>prefix+'____');}
function fresh(){return {responses:[],drafts:{},repairs:[],stage:'learn',index:0,answers:[],ratings:[],first:null,rounds:0,due:null,complete:false};}
function normalize(raw){const out={custom:[],records:{}};for(const g of Array.isArray(raw?.custom)?raw.custom:[]){if(!g||!/^local-[a-z0-9-]+$/.test(g.id)||typeof g.title!=='string'||typeof g.text!=='string'||!Array.isArray(g.cards)||g.cards.length<1||g.cards.length>16||g.text.length>15000||!g.cards.every(c=>c&&typeof c.term==='string'&&typeof c.meaning==='string'&&occurs(g.text,c.term)))continue;out.custom.push({...g,custom:true,label:'自导入 · 本地语篇'});if(out.custom.length>=100)break;}for(const g of [...groups,...out.custom]){const r=raw?.records?.[g.id];if(!r)continue;const clean={...fresh(),...r};if(!['learn','recall','read','quiz','translate','write','done'].includes(clean.stage))clean.stage='learn';clean.index=Math.max(0,Math.min(g.cards.length-1,Number.isInteger(clean.index)?clean.index:0));clean.answers=Array.isArray(clean.answers)?clean.answers.slice(0,g.cards.length).map(a=>typeof a==='boolean'?a:null):[];clean.responses=Array.isArray(clean.responses)?clean.responses.slice(0,g.cards.length).map(v=>typeof v==='string'?v.slice(0,500):null):[];clean.repairs=Array.isArray(clean.repairs)?clean.repairs.slice(0,g.cards.length).map(v=>v===true):[];const drafts={};for(const [key,value] of Object.entries(clean.drafts||{})){if((/^recall:\d{1,2}$/.test(key)||['translation','writing'].includes(key))&&typeof value==='string')drafts[key]=value.slice(0,5000);}clean.drafts=drafts;clean.ratings=Array.isArray(clean.ratings)?clean.ratings.slice(0,g.cards.length).map(Boolean):[];clean.rounds=Math.max(0,Math.min(1000,Number.isInteger(clean.rounds)?clean.rounds:0));clean.complete=clean.complete===true;clean.due=Number.isFinite(Date.parse(clean.due))?clean.due:null;out.records[g.id]=clean;}return out;}
function choose(data,now=Date.now()){const all=[...groups,...data.custom];return all.find(g=>data.records[g.id]&&!data.records[g.id].complete)||all.find(g=>data.records[g.id]?.due&&Date.parse(data.records[g.id].due)<=now)||all.find(g=>!data.records[g.id])||null;}
return {groups,paperSources,paperArchive,norm,check,cloze,occurs,importGroup,nextDue,fresh,normalize,choose};
});

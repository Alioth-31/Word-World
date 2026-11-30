/* Sense inventory and validated aggregate format; no authentic text is bundled. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldSenseCorpus=api;})(typeof window==='undefined'?null:window,function(){
'use strict';
const entries={
 account:{forms:['account','accounts','accounted','accounting'],senses:{explain:'解释原因（account for）',proportion:'占比例（account for）',record:'账户、记录、叙述',consider:'考虑（take into account）'}},
 subject:{forms:['subject','subjects','subjected','subjecting'],senses:{constraint:'受约束、使遭受',participant:'受试者',topic:'主题、学科、主语'}},
 claim:{forms:['claim','claims','claimed','claiming'],senses:{assert:'声称、主张',compensation:'索赔、要求给付',ownership:'权利主张、所有权'}},
 decline:{forms:['decline','declines','declined','declining'],senses:{decrease:'下降、衰退',refuse:'婉拒'}},
 fine:{forms:['fine','fines','fined','fining','finer','finest'],senses:{penalty:'罚款、处以罚款',subtle:'精细、细微',quality:'优良、好的',weather:'晴朗'}},
 appeal:{forms:['appeal','appeals','appealed','appealing'],senses:{attraction:'吸引力、吸引',legal:'上诉',request:'呼吁、请求'}},
 observe:{forms:['observe','observes','observed','observing'],senses:{notice:'观察、注意到',comply:'遵守',remark:'评论、指出',celebrate:'庆祝、纪念'}},
 bear:{forms:['bear','bears','bore','borne','bearing','born'],senses:{burden:'承担、忍受',relevance:'与……有关',carry:'携带、带有',birth:'生育',animal:'熊'}},
 draw:{forms:['draw','draws','drew','drawn','drawing'],senses:{conclude:'得出、推断',utilize:'借鉴、利用（draw on）',attract:'吸引',depict:'绘画',pull:'拉、取出',tie:'平局'}},
 rate:{forms:['rate','rates','rated','rating'],senses:{ratio:'比率、速度',evaluate:'评价、评级',price:'价格、费率'}},
 hold:{forms:['hold','holds','held','holding'],senses:{believe:'认为、主张',contain:'容纳、保持',event:'举行',grasp:'握住、抓住'}},
 figure:{forms:['figure','figures','figured','figuring'],senses:{number:'数字、数据',person:'人物',shape:'图形、形象',reason:'认为、理解、计算'}},
 issue:{forms:['issue','issues','issued','issuing'],senses:{topic:'问题、议题',release:'发布、发出',edition:'期刊期号、发行物'}},
 maintain:{forms:['maintain','maintains','maintained','maintaining'],senses:{preserve:'维持、维护',assert:'坚持认为'}},
 benefit:{forms:['benefit','benefits','benefited','benefitted','benefiting','benefitting'],senses:{advantage:'益处、福利',help:'使受益、从中获益'}},
 approach:{forms:['approach','approaches','approached','approaching'],senses:{method:'方法、途径',near:'接近、趋近',contact:'联系、接洽'}},
 significant:{forms:['significant'],senses:{important:'重要的、意义重大的',large:'相当可观的',statistical:'统计显著的'}},
 evidence:{forms:['evidence','evidences','evidenced','evidencing'],senses:{support:'证据、依据',show:'表明、证明'}},
 conduct:{forms:['conduct','conducts','conducted','conducting'],senses:{perform:'开展、实施',behavior:'行为、举止',transmit:'传导、传输'}},
 address:{forms:['address','addresses','addressed','addressing'],senses:{solve:'处理、应对',location:'地址',speak:'讲话、称呼'}}
};
const allowedSections=['cloze','reading-a','reading-b','translation','writing'];
function normalize(raw){
 if(!raw||raw.schema!==1||raw.inventory!=='ww-sense-v1'||typeof raw.corpus!=='string'||!raw.corpus.trim()||raw.corpus.length>200||!Array.isArray(raw.documents)||!raw.documents.length||raw.documents.length>1000||!Array.isArray(raw.rows))return null;
 const ids=new Set(),hashes=new Set(),docs=[];for(const d of raw.documents){if(!d||typeof d.id!=='string'||!d.id||d.id.length>100||ids.has(d.id)||!Number.isInteger(d.year)||d.year<1980||d.year>2100||!allowedSections.includes(d.section)||typeof d.source!=='string'||!d.source.trim()||d.source.length>500||!(/^[a-f0-9]{64}$/.test(d.sha256))||hashes.has(d.sha256)||!Number.isSafeInteger(d.tokens)||d.tokens<1)return null;ids.add(d.id);hashes.add(d.sha256);docs.push({id:d.id,year:d.year,section:d.section,source:d.source,sha256:d.sha256,tokens:d.tokens});}
 const rows=[],seen=new Set();for(const r of raw.rows){if(!r||!ids.has(r.doc)||!Object.hasOwn(entries,r.word)||seen.has(r.doc+'\0'+r.word)||!r.counts||!Number.isSafeInteger(r.candidates)||r.candidates<0)return null;const allowed=[...Object.keys(entries[r.word].senses),'other','unclear','unreviewed','excluded'];const counts={};let total=0;for(const [k,n] of Object.entries(r.counts)){if(!allowed.includes(k)||!Number.isSafeInteger(n)||n<0)return null;counts[k]=n;total+=n;}if(total!==r.candidates)return null;seen.add(r.doc+'\0'+r.word);rows.push({doc:r.doc,word:r.word,candidates:r.candidates,counts});}
 // A zero row is mandatory: absence of evidence is never silently converted into zero occurrences.
 if(rows.length!==docs.length*Object.keys(entries).length)return null;
 const tokensByDoc=new Map(docs.map(d=>[d.id,d.tokens]));for(const r of rows)if(r.candidates>tokensByDoc.get(r.doc))return null;
 return {schema:1,inventory:'ww-sense-v1',corpus:raw.corpus.trim(),documents:docs,rows};
}
function summarize(raw,word){const entry=entries[word];if(!entry||!raw)return null;const rows=raw.rows.filter(r=>r.word===word),counts=Object.fromEntries([...Object.keys(entry.senses),'other','unclear','unreviewed','excluded'].map(k=>[k,0]));let candidates=0;for(const r of rows){candidates+=r.candidates;for(const [k,n] of Object.entries(r.counts))counts[k]+=n;}const classified=candidates-counts.excluded-counts.unclear-counts.unreviewed;return {candidates,classified,reviewed:candidates-counts.unreviewed,unreviewed:counts.unreviewed,unclear:counts.unclear,excluded:counts.excluded,counts,documents:raw.documents.length,tokens:raw.documents.reduce((s,d)=>s+d.tokens,0),years:[...new Set(raw.documents.map(d=>d.year))].sort((a,b)=>a-b),sections:[...new Set(raw.documents.map(d=>d.section))]};}
return {entries,allowedSections,normalize,summarize};
});

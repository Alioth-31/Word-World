(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.WordWorldBackTranslation=api;
})(typeof window==='object'?window:null,function(){
 'use strict';

 // Keep the original question and answer together. Correct obvious split words
 // on the practice surface only, without changing the source paper or scoring.
 function clean(text){
  return text.replace(/<\/?u>/gi,'').replace(/\s+/g,' ').replace(/ +([,.;:?!])/g,'$1')
   .replace('migh t enable','might enable').replace('environmen t where','environment where')
   .replace('autonomou（s self-governing）man','autonomous (self-governing) man').trim();
 }
 // The anchors mark starts in an existing exam sentence. Never rebuild the
 // text from the annotations or attach a guide to an unmatched edition.
 function readingGuide(en,guide){
  if(!guide?.starts?.length||!guide.guide||!cloze({en,phrase:guide.phrase}))return;
  const chunks=[];
  let from=0;
  for(const anchor of guide.starts){
   const at=en.indexOf(anchor,from+1);
   if(at<0||/[a-z0-9]/i.test(en[at-1]))return;
   chunks.push(en.slice(from,at));
   from=at;
  }
  chunks.push(en.slice(from));
  return {chunks,phrase:guide.phrase,guide:guide.guide};
 }
 function cloze({en,phrase}){
  if(!phrase)return null;
  const start=en.indexOf(phrase);
  if(start<0||/[a-z]/i.test(en[start-1]||'')||/[a-z]/i.test(en[start+phrase.length]||''))return null;
  const before=en.slice(0,start),after=en.slice(start+phrase.length);
  if((before+' '+after).toLowerCase().includes(phrase.toLowerCase()))return null;
  return {before,target:phrase,after};
 }
 function sameExpression(phrase,answer){
  const normalize=text=>text.normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'")
   .trim().replace(/[.,;:!?。]+$/,'').trim().replace(/\s+/g,' ');
  return normalize(phrase)===normalize(answer);
 }
 function createCatalog(library,phrases=[],guides={}){
  const byId=new Map(),byYear=new Map();
  for(const year of library.years){
   const group=library.groups(year).find(g=>g.type==='translation'||g.type==='translation_sentences');
   if(!group)continue;
   const items=[];
   for(const q of group.questions){
    if(!/[a-z]/i.test(q.stem)||!/[\u3400-\u9fff]/.test(q.answer))continue;
    const en=clean(q.stem),id=year+':'+q.number;
    const paragraphs=[].concat(group.passage||[]).map(p=>clean(p).replace(/\(\s*(?:4[1-9]|50|7[1-5])\s*\)\s*/g,''));
    const position=paragraphs.findIndex(p=>p.includes(en));
    let context=paragraphs[position]||'';
    if(context===en){
     context=paragraphs.slice(Math.max(0,position-1),position+2).join('\n\n');
    }
    const item={id,year,number:q.number,en,zh:q.answer.trim(),context,...readingGuide(en,guides[id])};
    items.push(item);
    byId.set(id,item);
   }
   if(items.length)byYear.set(year,items);
  }
  const key=ref=>'w:'+ref.slice(0,4).join(':');
  function fromWord(term,index){
   const ref=library.references(term)[index];
   if(!ref)return null;
   if(curated.has(key(ref)))return curated.get(key(ref));
   const cue=library.context(term,index);
   if(!cue)return null;
   const en=clean(cue.before+cue.target+cue.after);
   const around=library.surroundings(term,index);
   const context=around?[around.previous,en,around.next].filter(Boolean).join(' '):'';
   return {id:key(ref),term,year:ref[0],en,zh:'',context};
  }
  function resolve(id,term){
   if(byId.has(id))return byId.get(id);
   if(!term)return null;
   const index=library.references(term).findIndex(ref=>key(ref)===id);
   return index===-1?null:fromWord(term,index);
  }
  const topics=new Map(),curated=new Map();
  for(const row of phrases){
   const item=resolve(row.id,row.term);
   if(!item||!item.en.includes(row.phrase))continue;
   const annotated={...item,topic:row.topic,phrase:row.phrase,guide:row.guide,zh:row.zh};
   if(!topics.has(row.topic))topics.set(row.topic,[]);
   topics.get(row.topic).push(annotated);
   curated.set(item.id,annotated);
  }
  return {byId,byYear,topics,curated,fromWord,resolve};
 }

 // Align words, not punctuation. Both strings retain their original casing,
 // punctuation and spacing for display. A different expression may be valid.
 function tokens(text){
  return [...text.matchAll(/\d+(?:[.,]\d+)*%?|[a-z0-9]+(?:['’][a-z0-9]+)*/gi)].map(m=>({
   key:m[0].toLowerCase().replace(/’/g,"'"),from:m.index,to:m.index+m[0].length
  }));
 }
 function align(original,answer){
  const a=tokens(original),b=tokens(answer);
  const grid=Array.from({length:a.length+1},()=>new Uint16Array(b.length+1));
  for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--){
   grid[i][j]=a[i].key===b[j].key?1+grid[i+1][j+1]:Math.max(grid[i+1][j],grid[i][j+1]);
  }
  // A gap on only one side still occupies a comparison step. Pair both
  // sides between the same two matched words, including the sentence ends.
  const changes=[],source=[],response=[];
  let i=0,j=0,fromA=0,fromB=0;
  function append(parts,text,words,from,to,offset){
   if(from===to)return '';
   const start=words[from].from,end=words[to-1].to;
   if(start>offset)parts.push({text:text.slice(offset,start),different:false});
   const changed=text.slice(start,end);
   parts.push({text:changed,different:true,change:changes.length});
   return changed;
  }
  let offsetA=0,offsetB=0;
  function gap(){
   if(i===fromA&&j===fromB)return;
   const left=append(source,original,a,fromA,i,offsetA);
   const right=append(response,answer,b,fromB,j,offsetB);
   if(left)offsetA=a[i-1].to;
   if(right)offsetB=b[j-1].to;
   changes.push({source:left,response:right,
    before:fromA?original.slice(a[fromA-1].from,a[fromA-1].to):'',
    after:i<a.length?original.slice(a[i].from,a[i].to):''});
  }
  while(i<a.length&&j<b.length){
   if(a[i].key===b[j].key){gap();fromA=++i;fromB=++j;}
   else if(grid[i+1][j]>=grid[i][j+1])i++;
   else j++;
  }
  i=a.length;j=b.length;
  gap();
  if(offsetA<original.length)source.push({text:original.slice(offsetA),different:false});
  if(offsetB<answer.length)response.push({text:answer.slice(offsetB),different:false});
  return {source,response,changes};
 }
 // Prompts only ask the learner to check meaning. They never score a paraphrase.
 const checks=[
  [/\b\d+(?:[.,]\d+)*%?/g,'核对时间与数字，看看数量和范围是否都表达清楚。'],
  [/\b(?:no|not|never|without|neither|nor|hardly|barely|few|little|unless)\b|n['’]t\b/gi,'留意否定和限制。改写后，意思的方向和程度是否一致？'],
  [/\b(?:only|except|must|may|might|could|should|likely|possible|possibly)\b/gi,'核对范围和语气，分清“可能”“必须”和“仅限”。'],
  [/\b(?:but|yet|however|although|though|despite|whereas|while|nevertheless)\b/gi,'转折、对比或时间关系表达清楚了吗？'],
  [/\b(?:if|because|since|therefore|thus|hence|consequently)\b/gi,'核对条件、原因和结果的关系。']
 ];
 function checkIndex(source,response){
  const signals=(text,pattern)=>(text.match(pattern)||[]).join(' ').toLowerCase().replace(/’/g,"'");
  return checks.findIndex(([pattern])=>signals(source,pattern)!==signals(response,pattern));
 }
 function checkpoint(source,response){
  return checks[checkIndex(source,response)]?.[1]||'写法不同也可能成立，先核对原意是否完整。';
 }
 function priorityChange(changes){
  let best=checks.length,index=0;
  changes.forEach(({source,response},i)=>{
   const rank=checkIndex(source,response);
   if(rank>=0&&rank<best){best=rank;index=i;}
  });
  return index;
 }
 function totals(rows,today){
  const counts={done:0,pending:0,due:0,scheduled:0};
  for(const row of Object.values(rows||{}))counts[['due','pending','scheduled','done'][priority(row,today)]]++;
  return counts;
 }
 const chinese=text=>/[\u3400-\u9fff]/.test(text);
 const english=text=>/[a-z]/i.test(text);
 const limits={zh:600,en:1200,note:160};
 function blank(item){
  return {stage:'read',term:item.term||'',zh:'',en:'',reference:false,note:'',last:'',due:''};
 }
 function advance(item,row,action,today,tomorrow){
  const next={...row};
  switch(action){
   case 'reference':
    if(!item.zh||row.stage!=='read')return null;
    next.reference=true;
    next.stage='recall';
    break;
   case 'translate':
   case 'postpone':
    if(row.stage!=='read'||!chinese(row.zh))return null;
    next.reference=false;
    next.stage='recall';
    if(action==='postpone')next.due=tomorrow;
    break;
   case 'edit':
    if(row.stage!=='recall')return null;
    next.stage='read';
    next.reference=false;
    next.due='';
    break;
   case 'compare':
    if(row.stage!=='recall'||!english(row.en))return null;
    next.stage='compare';
    next.due='';
    break;
   case 'rewrite':
   case 'schedule':
    if(!['compare','done'].includes(row.stage))return null;
    next.last=row.en;
    next.en='';
    next.stage='recall';
    next.due=action==='schedule'?tomorrow:'';
    break;
   case 'complete':
    if(row.stage!=='compare')return null;
    next.stage='done';
    next.due='';
    break;
   default:return null;
  }
  return {...next,day:today};
 }
 function priority(row,day){
  if(row.stage==='done')return 3;
  if(row.due)return row.due<=day?0:2;
  return 1;
 }
 function records(rows,day){
  return Object.entries(rows||{}).sort(([,a],[,b])=>priority(a,day)-priority(b,day)||b.updated-a.updated);
 }
 function validDate(s){
  return typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s);
 }
 function valid(rows,phrases=[]){
  if(rows===undefined)return true;
  if(!rows||typeof rows!=='object'||Array.isArray(rows))return false;
  for(const [id,r] of Object.entries(rows)){
   if(!r||typeof r!=='object'||!['read','recall','compare','done'].includes(r.stage))return false;
   if(typeof r.reference!=='boolean'||typeof r.term!=='string'||r.term.length>150)return false;
   if(r.term){
    if(!/^w:\d{4}(?::\d{1,8}){3}$/.test(id))return false;
    if(r.reference&&!phrases.some(p=>p.id===id&&p.term===r.term))return false;
   }else if(!/^\d{4}:\d{1,3}$/.test(id))return false;
   if(!validDate(r.day)||!Number.isSafeInteger(r.updated)||r.updated<0)return false;
   if(r.due!==''&&(r.stage!=='recall'||!validDate(r.due)))return false;
   for(const [field,max] of Object.entries({...limits,last:limits.en})){
    if(typeof r[field]!=='string'||r[field].length>max)return false;
   }
   if(r.stage==='read'?r.reference:!r.reference&&!chinese(r.zh))return false;
   if(['compare','done'].includes(r.stage)&&!english(r.en))return false;
  }
  return true;
 }
 return {createCatalog,cloze,sameExpression,align,checkpoint,priorityChange,totals,blank,advance,valid,records,priority,limits};
});

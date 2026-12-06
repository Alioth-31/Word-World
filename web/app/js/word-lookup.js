/* WordNet lookup and normalized saved selections. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.WordWorldLookup=api;
})(typeof window==='undefined'?null:window,function(){
 'use strict';
 const latin=/^\p{Script=Latin}+(?:['’\-]\p{Script=Latin}+)*(?: \p{Script=Latin}+(?:['’\-]\p{Script=Latin}+)*){0,6}$/u;
 const endings={
  n:[['s',''],['ses','s'],['xes','x'],['zes','z'],['ches','ch'],['shes','sh'],['men','man'],['ies','y']],
  v:[['s',''],['ies','y'],['es','e'],['es',''],['ed','e'],['ed',''],['ing','e'],['ing','']],
  a:[['er',''],['est',''],['er','e'],['est','e']]
 };
 function term(value){
  const text=String(value||'').normalize('NFKC').replace(/[‐‑]/g,'-').replace(/\s+/g,' ').trim()
   .replace(/^[^\p{Script=Latin}]+|[^\p{Script=Latin}]+$/gu,'');
  return text.length<=110&&latin.test(text)?text:'';
 }
 function key(value){return term(value).toLowerCase().replace(/’/g,"'");}
 function heads(value,exceptions={}){
  const normalized=key(value);
  if(!normalized)return [];
  const result=[[normalized,'']];
  const forms=Object.hasOwn(exceptions,normalized)?exceptions[normalized]:[];
  for(const [pos,base] of forms)result.push([base,pos]);
  if(normalized.includes(' '))return result;
  if(normalized.endsWith("'s")&&normalized.length>3)result.push([normalized.slice(0,-2),'n']);
  for(const [pos,rules] of Object.entries(endings)){
   for(const [last,replace] of rules){
    if(!normalized.endsWith(last)||normalized.length<=last.length+1)continue;
    const stem=normalized.slice(0,-last.length);
    result.push([stem+replace,pos]);
    if(!replace&&/^(?:ing|ed|er|est)$/.test(last)&&/([b-df-hj-np-tv-z])\1$/.test(stem))result.push([stem.slice(0,-1),pos]);
   }
  }
  return result;
 }
 function create(asset){
  return function lookup(value){
   const results=new Map();
   for(const [word,pos] of heads(value,asset.exceptions)){
    if(!Object.hasOwn(asset.entries,word))continue;
    for(const [type,id] of asset.entries[word]){
     if(pos&&pos!==type)continue;
     const sense=asset.senses[id];
     if(!sense)continue;
     if(!results.has(word))results.set(word,new Map());
     results.get(word).set(id,{pos:type,definition:sense[0],chinese:sense[1],examples:sense[2],synonyms:sense[3].filter(s=>s!==word)});
    }
   }
   return [...results].map(([word,senses])=>({word,senses:[...senses.values()]}));
  };
 }
 function saved(raw){
  const results=new Map();
  for(const item of Array.isArray(raw)?raw:[]){
   const actual=term(item?.term),id=key(actual);
   if(!id||results.has(id))continue;
   results.set(id,{
    term:actual,excerpt:typeof item.excerpt==='string'?item.excerpt.trim().slice(0,420):'',
    at:typeof item.at==='string'&&Number.isFinite(Date.parse(item.at))?item.at:''
   });
  }
  return [...results.values()];
 }
 return {term,key,heads,create,saved};
});

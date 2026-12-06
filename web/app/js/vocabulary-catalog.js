/* Catalog merge keeps existing word IDs and verified metadata intact. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldCatalog=api;})(typeof window==='undefined'?null:window,function(){
 'use strict';
 function merge(base,additions){
  const words=new Map(base.map(row=>[row.word,row]));
  for(const row of additions){
   if(!row||typeof row.word!=='string'||!/^[a-z]+(?:[ '-][a-z]+)*$/.test(row.word)||words.has(row.word))continue;
   if(typeof row.meaning!=='string'||!row.meaning.trim())continue;
   if(!row.word.includes(' ')&&!['example','exampleZh'].every(k=>typeof row[k]==='string'&&row[k].trim()))continue;
   const {word,meaning,example,exampleZh,phonetic}=row;
   words.set(word,{word,meaning,example,exampleZh,phonetic:typeof phonetic==='string'?phonetic:'',exampleSource:'原创学习例句',catalogSource:'original-project',priority:{}});
  }
  return [...words.values()];
 }
 return {merge};
});

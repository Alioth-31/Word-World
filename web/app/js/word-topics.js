/* Curated reading-expression groups, shared by dictionary and Word FC. */
(function(root,factory){const rows=factory();if(typeof module==='object'&&module.exports)module.exports=rows;else root.WordWorldTopics=rows;})(typeof window==='undefined'?null:window,function(){
 'use strict';
 const groups=[
  {id:'argument',title:'论证与证据',words:['claim','evidence','maintain'],note:'claim 提出主张；evidence 支撑主张；maintain that 表示坚持认为。'},
  {id:'causation',title:'因果表达',words:['account','attribute','contribute'],note:'account for 解释原因；attribute A to B 归因；contribute to 表示促成。'},
  {id:'response',title:'问题与应对',words:['issue','address','approach'],note:'issue 表示议题；address a problem 表示处理；approach 表示方法。'},
  {id:'interpretation',title:'观点与解读',words:['interpret','view','object'],note:'interpret A as B、view A as B 表示解读或看待；object to 表示反对。'},
  {id:'research',title:'研究与数据',words:['conduct','obtain','significant'],note:'conduct research 开展研究；obtain data 获取数据；significant difference 显著差异。'},
  {id:'quantity',title:'数量与变化',words:['substantial','decline','rate'],note:'substantial savings 可观的节省；decline in sales 销售下降；rate of growth 增长率。'},
  {id:'conditions',title:'假设与约束',words:['assume','subject','context'],note:'assume that 提出假设；be subject to 受约束；in the context of 在……背景下。'}
 ];
 return groups;
});

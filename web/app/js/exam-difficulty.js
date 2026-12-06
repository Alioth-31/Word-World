/* Paper-level reference only. Recent reports have inconsistent samples and means. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldExamDifficulty=api;})(typeof window==='undefined'?null:window,function(){
'use strict';
const years=Object.freeze({
 2016:{level:'lower',label:'年度均分较高',mean:54.82,quality:'secondary',scope:'2015—2021 年考试分析转载',source:'https://www.sohu.com/a/501409692_100247012'},
 2021:{level:'higher',label:'年度均分较低',mean:47.04,quality:'secondary',scope:'2015—2021 年考试分析转载',sample:1308461,source:'https://www.sohu.com/a/501409692_100247012'},
 2024:{level:'lower',label:'年度参考 · 相对较易',quality:'provisional',scope:'2024—2025 年非官方比较；样本口径不明',source:'https://lib.kmu.edu.cn/info/1102/9806.htm'},
 2025:{level:'higher',label:'年度参考 · 相对较难',quality:'provisional',scope:'2024—2025 年非官方比较；均分报告冲突',source:'https://lib.kmu.edu.cn/info/1102/9806.htm',reportedMeans:[46.8,52.8],additionalSources:['https://mtoutiao.xdf.cn/kaoyan/202607/15276842.html','https://kaoyan.xdf.cn/202506/14538227.html']}
});
function year(g){return g?.custom?null:g?.examReference?.year??null;}
function reference(g){const y=year(g);return y?{year:y,...(years[y]||{level:'unknown',label:'年度难度待核实',quality:'unknown'})}:null;}
function score(s,total){if(!s||!Number.isInteger(s.correct)||!Number.isInteger(s.total)||s.total!==total||s.total<1||s.correct<0||s.correct>s.total)return null;return {correct:s.correct,total:s.total,quiz:typeof s.quiz==='boolean'?s.quiz:null,meaning:typeof s.meaning==='boolean'?s.meaning:null};}
function personal(g,r){const n=g?.cards?.length||0,first=score(r?.first,n),assessment=score(r?.assessment,n)||first;if(!assessment)return null;return {first,assessment,weak:assessment.correct<assessment.total||assessment.quiz===false||assessment.meaning===false};}
function recordAssessment(r,first){if(first||r.reviewing)r.assessment={...r.last};return r.assessment;}
function select(groups,records,mode,now=Date.now()){
 const rows=groups.map((g,i)=>({g,i,ref:reference(g),p:personal(g,records[g.id]),r:records[g.id]}));
 if(mode==='review')return rows.filter(x=>x.p?.weak).sort((a,b)=>Number(!!b.r?.complete&&Date.parse(b.r.due)<=now)-Number(!!a.r?.complete&&Date.parse(a.r.due)<=now)||a.p.assessment.correct/a.p.assessment.total-b.p.assessment.correct/b.p.assessment.total||a.i-b.i).map(x=>x.g);
 if(mode==='difficulty'){const rank={lower:0,higher:1,unknown:2};return rows.filter(x=>x.ref).sort((a,b)=>rank[a.ref.level]-rank[b.ref.level]||a.ref.year-b.ref.year||a.i-b.i).map(x=>x.g);}
 if(/^20\d{2}$/.test(mode))return rows.filter(x=>x.ref?.year===Number(mode)).sort((a,b)=>a.g.examReference.textNumber-b.g.examReference.textNumber).map(x=>x.g);
 if(mode==='practice')return rows.filter(x=>!x.ref).map(x=>x.g);
 return groups.slice();
}
function yearly(groups,records,y){const rows=groups.filter(g=>year(g)===y);let complete=0,correct=0,total=0,quizCorrect=0,quizTotal=0;for(const g of rows){const p=personal(g,records[g.id]);if(!p?.first)continue;complete++;correct+=p.first.correct;total+=p.first.total;if(p.first.quiz!==null){quizTotal++;quizCorrect+=Number(p.first.quiz);}}return {groups:rows.length,complete,correct,total,quizCorrect,quizTotal};}
return {reference,personal,recordAssessment,select,yearly,years};});

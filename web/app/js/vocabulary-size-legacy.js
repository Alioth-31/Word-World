(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./vocabulary-size-data.js'):root.WordWorldVocabularySizeBank);if(typeof module==='object'&&module.exports)module.exports=api;else root.WordWorldVocabularySizeLegacy=api;})(typeof window==='undefined'?null:window,function(bank){'use strict';
 const VERSION='bnc-coca-20k-pilot-1',MAX=20000,byWord=new Map(bank.map(q=>[q.word,q]));
 const bands=Array.from({length:20},(_,i)=>bank.filter(q=>q.band===i+1));
 function validSession(s){if(!s||s.version!==VERSION||!['quick','full'].includes(s.mode)||!Array.isArray(s.items)||!Array.isArray(s.answers)||!Number.isFinite(Date.parse(s.started)))return false;const full=s.mode==='full',n=full?80:40;if(s.items.length!==n||s.answers.length>n||(full?s.form!=='all':!['A','B'].includes(s.form)))return false;const expected=new Set(bands.flatMap(b=>full?b:b.slice(s.form==='A'?0:2,s.form==='A'?2:4)).map(q=>q.word));return s.items.every(q=>expected.delete(q?.word)&&Array.isArray(q.order)&&q.order.length===4&&new Set(q.order).size===4&&q.order.every(x=>Number.isInteger(x)&&x>=0&&x<4))&&s.answers.every(x=>Number.isInteger(x)&&x>=-1&&x<4);}
 function question(s){if(!validSession(s)||s.answers.length===s.items.length)return null;const item=s.items[s.answers.length],q=byWord.get(item.word);return {word:q.word,pos:q.pos,options:item.order.map(i=>q.options[i])};}
 function answer(s,choice){if(!question(s)||!Number.isInteger(choice)||choice< -1||choice>3)return false;s.answers.push(choice);return true;}
 const sections=[[1,2],[3,5],[6,9],[10,14],[15,20]];
 function score(s,now=new Date()){
  if(!validSession(s)||s.answers.length!==s.items.length)return null;
  const rows=bands.map((_,i)=>({band:i+1,n:0,correct:0,wrong:0,unknown:0}));for(let i=0;i<s.items.length;i++){const item=s.items[i],row=rows[byWord.get(item.word).band-1],a=s.answers[i];row.n++;if(a===-1)row.unknown++;else if(item.order[a]===0)row.correct++;else row.wrong++;}
  const total=s.items.length,correct=rows.reduce((n,r)=>n+r.correct,0),wrong=rows.reduce((n,r)=>n+r.wrong,0),unknown=total-correct-wrong;
  const clamp=x=>Math.max(0,Math.min(MAX,x)),raw=MAX*correct/total,adjusted=clamp(MAX*(correct-wrong/3)/total),estimate=Math.round(adjusted/500)*500;
  // Hoeffding bound for independent, representative sampling and scores in [-1/3,1]. Not a calibrated interval.
  const margin=MAX*(4/3)*Math.sqrt(Math.log(40)/(2*total));
  const range=[Math.floor(clamp(adjusted-margin)/500)*500,Math.ceil(clamp(adjusted+margin)/500)*500];
  return {version:VERSION,mode:s.mode,form:s.form,started:s.started,at:now.toISOString(),total,correct,wrong,unknown,estimate,raw:Math.round(raw/500)*500,range,sections:sections.map(([lo,hi])=>{const rs=rows.slice(lo-1,hi);return {lo,hi,n:rs.reduce((n,r)=>n+r.n,0),correct:rs.reduce((n,r)=>n+r.correct,0),unknown:rs.reduce((n,r)=>n+r.unknown,0)};})};
 }
 return {VERSION,validSession,question,answer,score};
});

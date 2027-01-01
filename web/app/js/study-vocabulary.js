(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.WordWorldStudyVocabulary = api;
})(typeof window === 'undefined' ? null : window, function() {
  'use strict';
  const probability = n => Number.isFinite(n) && n >= 0 && n <= 1;
  const spelling = word => word.toLowerCase().replace(/’/g, "'");

  function profile(report, answers = []) {
    if (!Number.isFinite(report?.estimate) || report.estimate < 0 || report.estimate > 20000 ||
        !Array.isArray(report.range) || report.range.length !== 2 || !report.range.every(Number.isFinite) ||
        report.range[0] > report.estimate || report.range[1] < report.estimate) return null;
    const width = Math.max(1.1, (report.range[1] - report.range[0]) / 3200);
    const sections = Array.isArray(report.sections) ? report.sections : [];
    const bands = Array.isArray(report.bandMastery) && report.bandMastery.length === 20 && report.bandMastery.every(probability)
      ? report.bandMastery : Array.from({length:20}, (_, i) => {
        const base = 1 / (1 + Math.exp((i + .5 - report.estimate / 1000) / width));
        const section = sections.find(row => row && row.lo <= i + 1 && row.hi >= i + 1 &&
          row.n >= 5 && probability(row.correct / row.n));
        return section ? base * .8 + .2 * Math.max(0, (section.correct / section.n - .25) / .75) : base;
      });
    return {
      bands,
      evidence:new Map(answers.filter(row => typeof row.word === 'string' && typeof row.correct === 'boolean')
        .map(row => [spelling(row.word), row.correct]))
    };
  }

  function order(catalog, index, learner) {
    if (!learner) return catalog;
    const rows = catalog.map((word, rank) => {
      const id = spelling(word.word);
      const band = Object.hasOwn(index, id) ? index[id] : null;
      let mastery = learner.bands[band - 1];
      const observed = learner.evidence.get(id);
      if (observed !== undefined) mastery = observed ? .97 : (mastery ?? .6) * .46;
      const adjustment = probability(mastery)
        ? .65 * Math.max(0, mastery - .56) + .22 * Math.max(0, .35 - mastery) -
          .34 * (1 - Math.min(1, Math.abs(mastery - .48) / .55))
        : 0;
      return {word, rank, score:rank / catalog.length + adjustment};
    });
    rows.sort((a, b) => a.score - b.score || a.rank - b.rank);
    return rows.map(row => row.word);
  }

  // Confine reordering to nearby ranks. Keep every word, including easier foundations.
  function balance(catalog, learner) {
    const output=[];
    const basicSlots=!learner?1:learner.bands[1]<.45?2:learner.bands[2]>.8?0:1;
    for(let start=0;start<catalog.length;start+=16){
      const focus=[],basic=[];
      for(const item of catalog.slice(start,start+16)){
        const easy=['A1','A2'].includes(item.priority?.cefr);
        const missed=learner?.evidence.get(spelling(item.word))===false;
        (easy&&!missed?basic:focus).push(item);
      }
      for(let i=0;focus.length||basic.length;i++){
        const selectBasic=basicSlots===2?i%2===0:basicSlots===1&&i%4===2;
        output.push(selectBasic?basic.shift()||focus.shift():focus.shift()||basic.shift());
      }
    }
    return output;
  }

  // A readability heuristic for the order of examples, not a learner score.
  function contextOrder(options,bands,learner,used=new Set()){
    const targetLength=!learner?18:learner.bands[1]<.45?13:learner.bands[3]>.7?24:18;
    return options.map(({text,document,around,annotated},i)=>{
      const tokens=spelling(text).match(/[a-z]+(?:'[a-z]+)?/g)||[];
      let burden=0;
      for(const token of new Set(tokens)){
        const band=bands[token];
        if(learner?.evidence.has(token))burden+=learner.evidence.get(token)?0:1;
        else if(!Number.isInteger(band))burden+=.5;
        else burden+=learner?1-learner.bands[band-1]:Math.min(1,band/8);
      }
      const distance=Math.abs(tokens.length-targetLength);
      const noise=/\ba\(n\)|\s[,.;:]|\bText [1-5]\b|\b[A-Z][a-z]+[A-Z][a-z]+/.test(text);
      const cost=distance*.32+burden*.65+i*.3+Number(!around)*3+Number(used.has(document))*6+Number(noise)*4-(annotated?2:0);
      return {i,cost};
    }).sort((a,b)=>a.cost-b.cost||a.i-b.i).map(row=>row.i);
  }

  // Match complete, adjacent words spanning the indexed target. Never take a different
  // occurrence elsewhere in the sentence or bridge punctuation to create a phrase.
  function phraseGuide(catalog,glossary){
    const phrases=new Map(Object.entries(glossary));
    for(const item of catalog){
      if(item.word.includes(' ')&&item.meaning)phrases.set(spelling(item.word),item.meaning);
    }
    const byToken=new Map();
    for(const [phrase,meaning] of phrases){
      const words=phrase.split(' ');
      words.forEach((token,i)=>{
        if(!byToken.has(token))byToken.set(token,[]);
        byToken.get(token).push({phrase,meaning,before:words.slice(0,i).join(' '),after:words.slice(i+1).join(' ')});
      });
    }
    for(const list of byToken.values())list.sort((a,b)=>b.phrase.length-a.phrase.length);
    return (word,cue)=>{
      if(!cue||word.includes(' '))return null;
      const before=spelling(cue.before),after=spelling(cue.after);
      const surface=spelling(cue.target);
      const candidates=[...(byToken.get(surface)||[])];
      if(surface!==spelling(word))candidates.push(...(byToken.get(spelling(word))||[]));
      for(const item of candidates){
        const left=item.before?item.before+' ':'',right=item.after?' '+item.after:'';
        if(!before.endsWith(left)||!after.startsWith(right))continue;
        if(/[a-z'-]/.test(before.at(-left.length-1)||'')||/[a-z'-]/.test(after[right.length]||''))continue;
        const text=cue.before.slice(before.length-left.length)+cue.target+cue.after.slice(0,right.length);
        return {text,meaning:item.meaning,phrase:item.phrase};
      }
      return null;
    };
  }

  // Locate a specific occurrence in the paper even if its position in the
  // reading list changes. The term and the full chunk are checked separately.
  function cueKey(ref) {
    return Array.isArray(ref)&&ref.length===6?ref.join(':'):'';
  }

  function usageGuide(rows) {
    const notes=new Map(rows.map(row=>[row.word+'|'+row.key,row]));
    return (word,ref,cue)=>{
      const row=notes.get(word+'|'+cueKey(ref));
      if(!row||!cue?.target)return null;
      const text=cue.before+cue.target+cue.after, start=cue.before.length;
      const at=text.lastIndexOf(row.chunk,start),end=at+row.chunk.length;
      if(at<0||end<start+cue.target.length)return null;
      if(/[a-zA-Z]/.test(text[at-1]||'')||/[a-zA-Z]/.test(text[end]||''))return null;
      return row;
    };
  }

  function nextExamples(order,refs,record) {
    if(!order.length||!record)return order;
    const last=order.findIndex(i=>cueKey(refs[i])===record.lastCue);
    const retry=['again','hard'].includes(record.lastRating);
    const offset=last<0?(record.attempts||0)%order.length:(last+Number(!retry))%order.length;
    return order.slice(offset).concat(order.slice(0,offset));
  }

  function exposesAnswer(line,forms) {
    const tokens=value=>' '+value.normalize('NFKC').toLowerCase().replace(/[^a-z]+/g,' ').trim()+' ';
    const text=tokens(line);
    for(const term of forms)if(term&&/[a-z]/i.test(term)&&text.includes(tokens(term)))return true;
    return false;
  }

  // Cover the expression that actually contains this occurrence. If the
  // sentence gives the answer away elsewhere, the gloss still works alone.
  function reverseCue(word,cue,note,forms=[]) {
    const text=cue?cue.before+cue.target+cue.after:'';
    const chunk=note?.chunk||note?.text;
    const start=cue?.before.length||0,at=chunk?text.lastIndexOf(chunk,start):-1;
    const matched=at>=0&&at+chunk.length>=start+cue.target.length;
    const phrase=matched?chunk.includes(' '):word.word.includes(' ');
    const gloss=matched?note.meaning:word.meaning;
    const terms=new Set([word.word,cue?.target,...forms].filter(Boolean).map(spelling));
    if(!gloss||!/[\u3400-\u9fff]/.test(gloss)||exposesAnswer(gloss,terms))return null;
    let context=null;
    if(cue){
      const before=matched?text.slice(0,at):cue.before;
      const after=matched?text.slice(at+chunk.length):cue.after;
      if(!exposesAnswer(before,terms)&&!exposesAnswer(after,terms))context={before,after};
    }
    return {gloss,phrase,context};
  }

  return {profile, order, balance, contextOrder, phraseGuide, cueKey, usageGuide, nextExamples, reverseCue, exposesAnswer};
});

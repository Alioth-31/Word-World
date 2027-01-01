(function(){'use strict';
 const C=window.WordWorldFootballCollection,F=window.WordWorldFootball;
 function mount({read,rosterData,save,openWord,bank=()=>[]}){
  const $=id=>document.getElementById(id);let mode='packs',page=0,filter='all',revealed=null,opening=null,timer=null,xiMode='auto',xiPage=0;
  const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
  const button=(cls,text,fn)=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;return b;};
  function card(w,arrival=false){
   const b=button('fc-player-card',undefined,()=>openWord(w.id||w.word));b.dataset.stage=w.failed?'recovery':w.group;b.setAttribute('aria-label',w.word+' '+(C.labels[w.group]||'词汇')+'，查看词条');
   const head=el('span','fc-card-flags');head.append(el('span','',w.tier||'词汇'),el('span','',w.failed?'待恢复':C.labels[w.group]||'青训'));
   const emblem=el('span','fc-card-emblem','W');emblem.setAttribute('aria-hidden','true');
   const title=el('strong','fc-card-word',w.word),meaning=el('span','fc-card-meaning',w.meaning),foot=el('span','fc-card-foot',w.due?'到期复习':w.group==='starter'?'长期保持证据':w.successDays?'延迟成功 '+w.successDays+' 日':'待积累证据');
   b.append(head,emblem,title,meaning,foot);if(arrival)b.prepend(el('span','fc-arrival-tag',w.returning?'再次归队':'首次签约'));return b;
  }
  function showResult(){
   if(!opening)return;clearTimeout(timer);timer=null;
   const stage=$('fc-opening');stage.dataset.phase='result';$('fc-opening-tunnel').hidden=true;
   const list=$('fc-opening-cards');list.replaceChildren();
   for(const [i,w] of opening.rows.entries()){const node=card(w,true);node.style.setProperty('--fc-order',i);list.append(node);}
   $('fc-opening-status').textContent=`首次签约 ${opening.newCount} · 再次归队 ${opening.returnCount}`;
   $('fc-opening-skip').hidden=true;$('fc-opening-done').hidden=false;
   $('fc-opening-title').focus();
  }
  function dismissOpening(){clearTimeout(timer);timer=null;opening=null;$('fc-opening').hidden=true;}
  function beginOpening(p,s,packs,data,previous){
   if(opening||!C.open(s,packs,p.id))return;
   save();revealed=p.id;page=0;
   const all=C.collection({state:{...data.state,football:s},packs,words:data.words,key:data.key,roster:F.roster(data)});
   opening=C.revealSummary(p,all,previous);render();
   const stage=$('fc-opening'),reduce=!!data.state?.prefs?.reduceMotion||!!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
   stage.hidden=false;stage.dataset.motion=reduce?'reduced':'full';stage.dataset.phase='tunnel';$('fc-opening-tunnel').hidden=false;$('fc-opening-cards').replaceChildren();$('fc-opening-skip').hidden=false;$('fc-opening-done').hidden=true;
   $('fc-opening-title').textContent=p.kind==='recruit'?'青训新援亮相':'复习球员归队';$('fc-opening-status').textContent='球员正在入场…';$('fc-opening-title').focus();stage.scrollIntoView?.({block:'nearest'});
   if(reduce)showResult();else timer=setTimeout(showResult,1650);
  }
  $('fc-opening-skip').onclick=()=>{$('fc-opening').dataset.motion='reduced';showResult();};
  $('fc-opening-done').onclick=()=>{dismissOpening();render();$('fc-pack-result-title').focus();};
  const parent=$('fc-opening').closest?.('dialog');parent?.addEventListener('close',dismissOpening);
  function renderChemistry(all,data){
   const groups=C.chemistry(all,data.words,data.key),list=$('fc-chemistry-list');list.replaceChildren();
   $('fc-chemistry-count').textContent=groups.filter(g=>g.collected===g.members.length).length+'/'+groups.length+' 组集齐';
   for(const g of groups){const row=el('article','fc-chem-group'),head=el('div','fc-chem-head'),nodes=el('div','fc-chem-nodes');head.append(el('strong','',g.title),el('small','',g.collected+'/'+g.members.length+' 收藏 · '+g.stable+' 稳定'));row.append(head);
    for(const w of g.members){const b=button('fc-chem-node',w.word,()=>openWord(w.id||w.word));b.dataset.status=w.stable?'stable':w.owned?'owned':'missing';b.setAttribute('aria-label',w.word+' · '+(w.stable?'稳定':w.owned?'已收藏':'待收集'));b.append(el('small','',w.stable?'稳定':w.owned?'已收藏':'待收集'));nodes.append(b);}row.append(nodes,el('p','',g.note));list.append(row);
   }if(!groups.length)list.append(el('p','fc-collect-empty','当前词库暂无已整理的关联组。'));
  }
  function render(){
   const data=rosterData(),s=read(),packs=C.packs(s.matches,data.words,data.key,bank()),opened=new Set(s.openedPacks||[]),all=C.collection({state:{...data.state,football:s},packs,words:data.words,key:data.key,roster:F.roster(data)}),pending=packs.filter(p=>!opened.has(p.id));
   $('fc-pack-count').textContent='待开 '+pending.length;
   $('fc-collection-count').textContent='收藏 '+all.length;
   $('fc-collection-starter-count').textContent='首发 '+C.recommendedXI(all).length+'/11';
   for(const k of ['packs','cards','xi']){$('fc-collect-'+k).hidden=k!==mode;$('fc-collect-tab-'+k).setAttribute('aria-pressed',String(k===mode));}
   if(mode==='packs'){
    $('fc-pack-list').hidden=!!opening;
    const list=$('fc-pack-list');list.replaceChildren();const shown=pending.slice(0,8+page*8);
    for(const p of shown){const row=el('div','fc-pack-row'),art=el('div','fc-pack-art',p.kind==='recruit'?'青训':'复习'),copy=el('div','fc-pack-copy');copy.append(el('strong','',p.kind==='recruit'?'青训招募包':'复习归队包'),el('small','',p.day+' · '+p.words.length+' 张卡 · 来源 '+p.poolSize+' 个词'));const b=button('fc-pack-open','开启',()=>beginOpening(p,s,packs,data,all));row.append(art,copy,b);list.append(row);}
    $('fc-pack-match').hidden=!!opening||pending.length>0;
    if(!pending.length){
     const empty=el('div','fc-collect-empty');
     empty.append(el('strong','','暂无待开卡包'),el('p','','完成语篇或到期复习，争取下一次招募。'));
     list.append(empty);
    }
    $('fc-pack-more').hidden=!!opening||shown.length>=pending.length;
    const last=packs.find(p=>p.id===revealed&&opened.has(p.id))||packs.find(p=>opened.has(p.id));const result=$('fc-pack-result');result.replaceChildren();$('fc-pack-reveal').hidden=!!opening||!last;
    if(last){$('fc-pack-result-title').textContent=(last.kind==='recruit'?'青训招募':'复习归队')+' · '+last.day;const byId=new Map(all.map(w=>[w.id,w]));for(const id of last.words){const w=byId.get(id);if(w)result.append(card(w));}}
   }else if(mode==='cards'){
    const filtered=all.filter(c=>filter==='all'||(filter==='recovery'?c.failed:c.group===filter));const list=$('fc-collection-list');list.replaceChildren();for(const w of filtered.slice(0,12+page*12))list.append(card(w));if(!filtered.length)list.append(el('p','fc-collect-empty','此分类暂无球员。'));$('fc-collection-more').hidden=filtered.length<=12+page*12;
   }else{
    const manual=xiMode==='manual',selected=WordWorldCycle.lineup(s.selectedXI,all),rows=manual?selected:C.recommendedXI(all);$('fc-xi-auto').setAttribute('aria-pressed',String(!manual));$('fc-xi-manual').setAttribute('aria-pressed',String(manual));$('fc-xi-hint').textContent=manual?'自选阵容 · '+selected.filter(w=>w.group==='starter'&&!w.failed).length+' 名稳定球员，'+selected.filter(w=>w.group!=='starter'||w.failed).length+' 名待巩固球员':'推荐首发只选已收藏且具备长期保持证据的词。';$('fc-xi-picker').hidden=!manual;const list=$('fc-collection-xi');list.replaceChildren();list.setAttribute('aria-label',manual?'自选阵容 4–3–3':'推荐首发阵型 4–3–3');if(manual)renderPicker(s,all,selected);for(const line of F.lineup(rows)){const group=el('div','fc-lineup-row');for(const w of line){if(w){const b=button('fc-lineup-slot is-word',undefined,()=>openWord(w.id||w.word));b.dataset.rotation=String(w.group!=='starter'||w.failed);b.append(el('span','',w.group==='starter'&&!w.failed?'首发':'轮换'),el('strong','',w.word));group.append(b);}else group.append(el('span','fc-lineup-slot','—'));}list.append(group);}renderChemistry(all,data);
   }
  }
  function renderPicker(s,all,selected){const ids=new Set(selected.map(w=>w.id)),q=$('fc-xi-search').value.trim().toLowerCase(),list=$('fc-xi-options');$('fc-xi-selected').textContent=ids.size+' / 11 已选择';
   $('fc-xi-fill').disabled=!C.recommendedXI(all).length;
   $('fc-xi-search').disabled=!all.length;list.replaceChildren();const matches=all.filter(c=>!q||(c.word+' '+c.meaning).toLowerCase().includes(q)).sort((a,b)=>Number(ids.has(b.id))-Number(ids.has(a.id))||a.rank-b.rank),shown=matches.slice(0,12+xiPage*12);for(const w of shown){const label=el('label'),input=el('input');input.type='checkbox';input.checked=ids.has(w.id);input.disabled=!input.checked&&ids.size>=11;input.setAttribute('aria-label','选择 '+w.word);input.onchange=()=>{const next=new Set(ids);if(input.checked&&next.size<11)next.add(w.id);else if(!input.checked)next.delete(w.id);s.selectedXI=[...next];save();render();};label.append(input,el('span','',w.word),el('small','',w.failed?'待恢复':C.labels[w.group]||'青训'));list.append(label);}if(!shown.length)list.append(el('p','fc-collect-empty',q?'没有匹配球员':'先通过学习获得球员卡'));$('fc-xi-more').hidden=shown.length>=matches.length;$('fc-xi-fill').onclick=()=>{s.selectedXI=C.recommendedXI(all).map(w=>w.id);save();render();};}
  $('fc-pack-match').onclick=()=>$('fc-open').click();
  $('fc-xi-auto').onclick=()=>{xiMode='auto';render();};$('fc-xi-manual').onclick=()=>{
   xiMode='manual';
   xiPage=0;
   render();
   $('fc-xi-search').scrollIntoView({block:'nearest'});
  };$('fc-xi-search').oninput=()=>{xiPage=0;render();};$('fc-xi-more').onclick=()=>{xiPage++;render();};
  for(const k of ['packs','cards','xi'])$('fc-collect-tab-'+k).onclick=()=>{dismissOpening();mode=k;page=0;render();};
  $('fc-pack-more').onclick=$('fc-collection-more').onclick=()=>{page++;render();};$('fc-collection-filter').addEventListener('change',e=>{filter=e.target.value;page=0;render();});
  function showTab(which){if(!['packs','cards','xi'].includes(which))return;dismissOpening();mode=which;page=0;render();}
  return {render,dismissOpening,showTab,showPacks(){showTab('packs');}};
 }
 window.WordWorldFootballCollectionUI={mount};
})();

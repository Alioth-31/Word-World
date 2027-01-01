(function(){
 'use strict';
 const D=window.WordWorldLookup;
 const results=D.create(window.WordWorldLookupData);
 const posLabels={n:'名词',v:'动词',a:'形容词',r:'副词'};
 const readable='.pg-paper-text,.pg-paper-prompt,.pg-paper-shared-options,#pg-body .pg-paper-choices,.wl-context-text,#wl-example,#wl-shell #wl-word';
 const create=(tag,text,cls)=>{
  const el=document.createElement(tag);
  if(text!=null)el.textContent=text;
  if(cls)el.className=cls;
  return el;
 };
 const button=(text,fn,cls)=>{
  const el=create('button',text,cls);
  el.type='button';
  el.onclick=fn;
  return el;
 };

 function mount({read,storeFavorites,word,refresh}){
  const dialog=document.getElementById('lookup-dialog');
  const title=document.getElementById('lookup-title');
  const body=document.getElementById('lookup-body');
  const favorite=document.getElementById('lookup-favorite');
  const toolbar=document.getElementById('lookup-toolbar');
  const lesson=document.getElementById('wl-shell');
  const lessonActive=()=>!lesson.hidden;
  let current=null,pending=null,frame=0;
  read().savedLookups=D.saved(read().savedLookups);

  const local=term=>word(term)||word(D.key(term));
  const collection=()=>read().savedLookups;
  function isSaved(item){
   const existing=local(item.term);
   return existing?read().savedWords.includes(existing.word):collection().some(row=>D.key(row.term)===D.key(item.term));
  }
  let saving=false,bookmarkButton,bookmarkItem;
  const notice=create('p',null,'lookup-alert');
  notice.setAttribute('role','alert');
  async function toggle(item){
   if(saving)return;
   saving=true;
   notice.remove();
   const existing=local(item.term),present=isSaved(item);
   const rows=collection().filter(row=>D.key(row.term)!==D.key(item.term));
   let ids=read().savedWords;
   if(existing){
    const wordId=existing.word;
    ids=present?ids.filter(id=>id!==wordId):[...ids,wordId];
   }
   if(!present&&(!existing||item.excerpt)){
    rows.push({term:item.term,excerpt:item.excerpt||'',at:new Date().toISOString()});
   }
   try{
    await storeFavorites(ids,D.saved(rows));
   }catch(error){
    notice.textContent=error.code==='STALE'?'另一页面已更新收藏，请刷新后重试。':'收藏更改未保存，请检查设备空间后重试。';
    (dialog.open?dialog:lessonActive()?lesson:document.querySelector('#detail[open]')||document.body).append(notice);
    return;
   }finally{saving=false;}
   refresh();
   if(current)updateFavorite(favorite,current);
   if(pending)updateFavorite(quickSave,pending);
   if(bookmarkButton)updateFavorite(bookmarkButton,bookmarkItem);
  }
  function updateFavorite(control,item){
   const saved=isSaved(item);
   control.textContent=saved?'已收藏':'收藏';
   control.title=saved?'取消收藏':'收藏';
   control.setAttribute('aria-pressed',String(saved));
  }

  function senseItem(sense){
   const item=create('li',null,'lookup-sense');
   if(sense.chinese.length)item.append(create('strong',sense.chinese.join('；')));
   const definition=create('p',sense.definition);
   definition.lang='en';
   item.append(definition);
   if(sense.examples[0]){
    const example=create('p',sense.examples[0],'lookup-usage');
    example.lang='en';
    item.append(example);
   }
   if(sense.synonyms.length){
    const synonyms=create('p','同义词 '+sense.synonyms.join(' · '),'lookup-muted');
    item.append(synonyms);
   }
   return item;
  }

  function lookupGroups(groups,item){
   if(!groups.length)return;
   const section=create('section',null,'lookup-dictionary');
   const tabs=create('div',null,'lookup-filter'),content=create('div');
   tabs.setAttribute('role','group');
   tabs.setAttribute('aria-label','按词性查看释义');
   const kinds=Object.keys(posLabels).filter(pos=>groups.some(group=>group.senses.some(s=>s.pos===pos)));
   function select(value){
    content.replaceChildren();
    const playback=window.WordWorldPronunciation;
    const currentVoice=body.querySelector('.ww-pronunciation');
    if(currentVoice?.querySelector('.ww-voice-role')){
     playback.stop();
     currentVoice.replaceWith(playback.controls({word:item.term,pos:({a:'adj',r:'adv'})[value]||value}));
    }
    for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.dataset.pos===value));
    for(const group of groups){
     const visible=group.senses.filter(sense=>!value||sense.pos===value);
     if(!visible.length)continue;
     if(group.word!==D.key(item.term)){
      const lemma=create('h4',group.word,'lookup-lemma');
      lemma.lang='en';
      content.append(lemma);
      if(!playback.recording(item.term)&&playback.recording(group.word)){
       content.append(playback.controls({word:group.word,pos:({a:'adj',r:'adv'})[value]||value}));
      }
     }
     for(const pos of kinds){
      const senses=visible.filter(sense=>sense.pos===pos);
      if(!senses.length)continue;
      const list=create('ol',null,'lookup-senses');
      list.append(...senses.slice(0,3).map(senseItem));
      content.append(create('h4',posLabels[pos]+' · '+senses.length,'lookup-pos'),list);
      if(senses.length>3){
       const more=create('details',null,'lookup-more');
       const remaining=create('ol',null,'lookup-senses');
       remaining.start=4;
       remaining.append(...senses.slice(3).map(senseItem));
       more.append(create('summary','查看其余 '+(senses.length-3)+' 个义项'),remaining);
       content.append(more);
      }
     }
    }
   }
   if(kinds.length>1){
    for(const pos of ['',...kinds]){
     const tab=button(posLabels[pos]||'全部',()=>select(pos),'lookup-tab');
     tab.dataset.pos=pos;
     tabs.append(tab);
    }
    section.append(tabs);
   }
   select('');
   section.append(content,create('p','Princeton WordNet · Chinese Open Wordnet','lookup-muted lookup-source'));
   body.append(section);
  }

  function open(value){
   if(lessonActive())return false;
   const item=typeof value==='string'?{term:value}:{...value};
   item.term=D.term(item.term);
   if(!item.term)return false;
   const key=D.key(item.term),groups=results(item.term);
   const stored=collection().find(row=>D.key(row.term)===key);
   item.excerpt=item.excerpt||stored?.excerpt||'';
   current=item;
   toolbar.hidden=true;
   pending=null;
   window.getSelection()?.removeAllRanges();
   window.WordWorldPronunciation.stop();
   title.textContent=item.term;
   title.lang='en';
   updateFavorite(favorite,item);
   body.replaceChildren();
   const audio=window.WordWorldPronunciation.controls({word:item.term});
   if(audio)body.append(audio);
   const existing=local(item.term);
   if(existing){
    const brief=create('div',null,'lookup-brief');
    brief.append(create('small','词库简释'),create('p',existing.meaning));
    body.append(brief);
   }
   if(item.excerpt){
    const excerpt=create('p',item.excerpt,'lookup-context');
    excerpt.lang='en';
    const source=item.excerpt.toLowerCase(),target=item.term.toLowerCase(),at=source.indexOf(target);
    if(at>=0&&at===source.lastIndexOf(target)&&!/[a-z]/.test(source[at-1]||'')&&!/[a-z]/.test(source[at+target.length]||'')){
     const cue={before:item.excerpt.slice(0,at),target:item.excerpt.slice(at,at+target.length),after:item.excerpt.slice(at+target.length)};
     WordWorldReading.excerpt(excerpt,cue);
     const note=WordWorldReading.phraseNote(target,cue);
     if(note)body.append(note);
    }
    body.append(excerpt);
   }
   lookupGroups(groups,item);
   if(!existing&&!groups.length){
    body.append(create('p','词典暂未收录这个词或短语。','lookup-muted'));
    const tokens=[...new Set(key.split(' '))];
    if(tokens.length>1){
     const items=tokens.filter(token=>local(token)||results(token).length);
     if(items.length){
      const links=create('div',null,'lookup-tokens');
      links.append(...items.map(token=>button(token,()=>open({term:token,excerpt:item.excerpt}),'lookup-secondary')));
      body.append(create('h3','查其中的单词'),links);
     }
    }
   }
   if(!dialog.open)dialog.showModal();
   body.scrollTop=0;
   return true;
  }
  favorite.onclick=()=>{if(current)toggle(current);};
  document.getElementById('lookup-close').onclick=()=>dialog.close();
  dialog.addEventListener('keydown',event=>{if(event.key==='Escape')event.stopPropagation();});
  dialog.addEventListener('close',()=>{
   if(dialog.open)return;
   window.WordWorldPronunciation.stop();
   current=null;
   notice.remove();
  });

  function surrounding(range,target){
   const start=range.cloneRange();
   start.selectNodeContents(target);
   start.setEnd(range.startContainer,range.startOffset);
   const index=start.toString().length,text=target.textContent;
   if(typeof Intl.Segmenter==='function'){
    const segments=new Intl.Segmenter('en',{granularity:'sentence'}).segment(text);
    const sentence=segments.containing(index)?.segment?.trim();
    if(sentence&&sentence.length<=420)return sentence;
   }
   return text.slice(Math.max(0,index-120),index+230).trim();
  }

  function updateSelection(){
   frame=0;
   if(dialog.open)return;
   const selection=window.getSelection();
   const raw=selection?.toString();
   const term=D.term(raw);
   if(!term||!selection?.rangeCount){
    if(!toolbar.contains(document.activeElement)){toolbar.hidden=true;pending=null;}
    return;
   }
   const range=selection.getRangeAt(0);
   const first=range.startContainer.parentElement,last=range.endContainer.parentElement;
   const origin=first?.closest(readable);
   const studying=lessonActive();
   if(!origin||!origin.contains(last)||origin.closest('[hidden]')||origin.closest('#detail')||(studying&&!lesson.contains(origin))){
    toolbar.hidden=true;
    pending=null;
    return;
   }
   const rect=range.getBoundingClientRect();
   if(!rect.width||rect.bottom<0||rect.top>window.innerHeight){
    toolbar.hidden=true;
    pending=null;
    return;
   }
   const paragraph=first.closest('p');
   pending={term,excerpt:surrounding(range,paragraph&&paragraph.contains(last)?paragraph:origin)};
   updateFavorite(quickSave,pending);
   quickOpen.hidden=studying;
   toolbar.hidden=false;
   const w=toolbar.offsetWidth,h=toolbar.offsetHeight;
   toolbar.style.left=Math.max(8,Math.min(window.innerWidth-w-8,rect.left+(rect.width-w)/2))+'px';
   toolbar.style.top=(rect.top>=h+12?rect.top-h-8:Math.min(window.innerHeight-h-8,rect.bottom+8))+'px';
  }
  function schedule(){if(!frame)frame=window.requestAnimationFrame(updateSelection);}
  const quickOpen=button('查词义',()=>{if(pending)open(pending);},'lookup-primary');
  const quickSave=button('收藏',()=>{if(pending)toggle(pending);},'lookup-secondary');
  toolbar.append(quickOpen,quickSave);
  notice.onclick=()=>notice.remove();
  toolbar.addEventListener('pointerdown',event=>{event.preventDefault();});
  new MutationObserver(()=>{
   toolbar.hidden=true;
   pending=null;
   notice.remove();
   if(lessonActive()&&dialog.open)dialog.close();
   schedule();
  }).observe(lesson,{attributes:true,attributeFilter:['hidden']});
  document.addEventListener('selectionchange',schedule);
  document.addEventListener('pointerup',schedule);
  window.addEventListener('scroll',schedule,true);
  window.addEventListener('resize',schedule);

  function extras(query=''){
   const needle=query.toLowerCase();
   return collection().filter(row=>!local(row.term)&&row.term.toLowerCase().includes(needle));
  }
  function showSaved(container,rows){
   container.replaceChildren();
   container.hidden=!rows.length;
   if(rows.length)container.append(create('h3','划词收藏'));
   for(const item of rows){
    const row=button('',()=>open(item),'word-row lookup-saved-row');
    const title=create('strong',item.term);
    title.lang='en';
    row.append(title);
    if(item.excerpt)row.append(create('small',item.excerpt));
    container.append(row);
   }
  }
  function bookmark(control,item){
   if(bookmarkItem?.term!==item.term)notice.remove();
   bookmarkButton=control;
   bookmarkItem=item;
   updateFavorite(control,item);
   control.onclick=()=>toggle(item);
  }
  return {open,extras,showSaved,bookmark};
 }
 window.WordWorldLookupUI={mount};
})();

'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(require('node:path').resolve(__dirname,'../dist/index.html')).href;

async function readingAndAssessment(browser,width){
 const page=await browser.newPage({offline:true,viewport:{width,height:width===320?568:844}});
 page.setDefaultTimeout(4000);
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 const click=selector=>page.locator(selector).first().click();
 await page.goto(url);
 await click('#roadmap-home');
 await click('#roadmap-edit');
 await click('#roadmap-cancel');
 await click('#sheet-back');
 await click('[data-view=library]');
 await click('#library-home .path-personal');
 await page.locator('.pg-catalog-rows .pg-list-row').nth(1).click();
 await click('.paper-size');
 const position=await page.evaluate(()=>{window.scrollTo(0,420);return window.scrollY});
 assert(position>0);
 await click('.paper-terms-toggle');
 await click('.pg-paper-term');
 await click('.pg-paper-gloss .pg-quiet');
 await click('#lookup-close');
 await click('#pg-close');
 await page.locator('.pg-vocabulary-list').waitFor();
 await click('#pg-close');
 assert.equal(await page.evaluate(()=>window.scrollY),position);
 await click('.paper-toolbar .pg-button');
 await click('.pg-paper-choices .pg-option');
 await click('#pg-close');
 assert.equal(await page.evaluate(()=>window.scrollY),position);
 assert.equal(await page.locator('.paper-size').getAttribute('aria-pressed'),'true');
 await click('#pg-close');
 await page.locator('.pg-catalog-rows').waitFor();
 await click('#pg-close');
 await click('#sheet-grabber');
 await click('[data-view=profile]');
 await click('#vocab-size-open');
 await click('.vs-mode');
 await click('.vs-quiet');
 await page.locator('.vs-clock').waitFor();
 const word=await page.locator('.vs-word').innerText();

 assert(await page.locator('.vs-alternatives').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
 await click('#vocab-size-close');
 await click('#vocab-size-open');
 await page.getByText('放弃未完成检测',{exact:true}).click();
 await click('.vs-confirm .vs-quiet');
 await click('#vocab-size-body .vs-primary');
 assert.equal(await page.locator('.vs-word').innerText(),word);
 await click('#vocab-size-close');
 await click('#vocab-size-open');
 await page.getByText('放弃未完成检测',{exact:true}).click();
 await click('.vs-discard');
 assert.equal(await page.locator('.vs-mode').count(),2);
 assert.deepEqual(errors,[]);
 await page.close();
 console.log('PASS reader and assessment',width);
}

async function exercise(browser,width){
 const context=await browser.newContext({offline:true,viewport:{width,height:width===320?568:844}});
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.setDefaultTimeout(4000);
 await page.goto(url);
 await page.evaluate(async()=>{
  const now=Date.now(),dayMs=86400000;
  const record={due:new Date(now-1000).toISOString(),interval:7*dayMs,attempts:4,lastRating:'good',lastReviewed:new Date(now-7*dayMs).toISOString()};
  state.progress.abandon=record;
  state.skills['exam-context-account']={...record,due:new Date(now+dayMs).toISOString()};
  await save();
  render();
 });
 const click=selector=>page.locator(selector).click();
 const read=()=>page.evaluate(()=>localStorage.getItem(key));
 await click('#pg-start');
 await click('#wl-close');
 await page.locator('#wl-shell').waitFor({state:'hidden'});
 await click('[data-view=library]');
 await page.locator('#search').waitFor();
 await click('#sheet-grabber');
 await page.locator('#navigation-sheet').waitFor({state:'hidden'});
 await click('#pg-start');
 assert.equal(await page.locator('#wl-example:visible').count(),0);
 await click('#wl-reveal');
 const sentence=page.locator('#wl-example');
 await sentence.locator('mark').waitFor();
 const first=await sentence.innerText();
 await page.getByRole('button',{name:'下一句'}).click();
 const second=await sentence.innerText();
 assert.notEqual(second,first);
 const swipe=async(dx,dy)=>sentence.evaluate((el,[dx,dy])=>{
  const touch={pointerType:'touch',isPrimary:true,clientX:120,clientY:100};
  el.dispatchEvent(new PointerEvent('pointerdown',touch));
  el.dispatchEvent(new PointerEvent('pointerup',{...touch,clientX:120+dx,clientY:100+dy}));
 },[dx,dy]);
 await swipe(90,0);
 assert.equal(await sentence.innerText(),first);
 await swipe(-65,90);
 assert.equal(await sentence.innerText(),first);
 await swipe(-90,0);
 assert.equal(await sentence.innerText(),second);
 await click('[data-wl-rating=again]');
 await page.locator('#wl-next').waitFor();
 assert.equal(await sentence.innerText(),second);
 const feedback=page.locator('.wl-footer #wl-feedback');
 assert(await feedback.evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight));
 await page.reload();
 await click('#pg-start');
 await click('#wl-next');
 await click('#wl-reveal');
 await click('#wl-next');
 await click('#wl-reveal');
 await click('[data-wl-rating=hard]');
 await click('#wl-next');
 const note=page.locator('#wl-result-note');
 await note.waitFor();
 const text=await note.innerText();
 assert.match(text,/没想起 1 项/);
 assert.match(text,/费力想起 1 项/);
 assert(await page.locator('#wl-result h2').evaluate(e=>document.activeElement===e));
 assert.equal(await note.getByRole('heading',{level:3}).count(),3);
 const before=await read();
 assert.equal(JSON.parse(before).progress.abandon.attempts,5);
 const review=page.locator('#wl-word-review details').first();
 assert.match(await review.innerText(),/abandon/);
 await review.locator('summary').click();
 assert.match(await review.innerText(),/费力想起/);
 const cue=review.locator('mark');
 const original=await cue.evaluate(e=>e.parentElement.textContent);
 await review.getByRole('button',{name:'下一句'}).click();
 assert.notEqual(await cue.evaluate(e=>e.parentElement.textContent),original);
 await review.getByRole('button',{name:'上一句'}).click();
 assert.equal(await cue.evaluate(e=>e.parentElement.textContent),original);
 await review.locator('summary').click();
 assert.equal(await read(),before);
 const open=page.getByRole('button',{name:/练一题新语境/});
 await open.click();
 const group=page.getByRole('radiogroup');
 await group.waitFor();
 assert.equal(await page.evaluate(()=>document.activeElement.id),'exam-dialog-title');
 await page.keyboard.press('Tab');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'exam-close');
 await page.keyboard.press('Tab');
 const choices=group.getByRole('radio');
 assert(await choices.first().evaluate(e=>document.activeElement===e));
 await page.keyboard.press('ArrowDown');
 assert.equal(await choices.nth(1).getAttribute('aria-checked'),'true');
 await page.keyboard.press('End');
 assert.equal(await choices.last().getAttribute('aria-checked'),'true');
 await page.keyboard.press('ArrowDown');
 assert.equal(await choices.first().getAttribute('aria-checked'),'true');
 await page.keyboard.press('Tab');
 assert(await page.locator('.context-confirm').evaluate(e=>document.activeElement===e));
 assert.equal(await read(),before);
 await page.getByText('稍后再做',{exact:true}).click();
 await page.waitForFunction(()=>!document.querySelector('#exam-dialog').open);
 assert.equal(await read(),before);
 assert(await open.evaluate(e=>e===document.activeElement));
 await open.click();
 const correct=await page.evaluate(()=>nextContext().correct);
 await page.locator('.exam-option').nth(correct).press('Enter');
 assert.equal(await read(),before);
 await click('.context-confirm');
 await page.locator('.exam-result').waitFor();
 assert.equal(await page.locator('.context-response').innerText(),'你的选择：'+await page.evaluate(i=>WordWorldContextTransfer.bank[0].options[i],correct));
 await page.getByText('返回小结',{exact:true}).click();
 await page.waitForFunction(()=>document.activeElement===document.querySelector('#wl-result h2'));
 const saved=JSON.parse(await read());
 assert.equal(saved.contextTransfer.length,1);
 assert.equal(saved.contextTransfer[0].correct,true);
 assert.deepEqual(saved.progress,JSON.parse(before).progress);
 assert.deepEqual(saved.evidence,JSON.parse(before).evidence);
 await page.evaluate(()=>{
  const elements=[...document.querySelectorAll('#wl-shell, #wl-shell *')];
  const sizes=elements.map(e=>parseFloat(getComputedStyle(e).fontSize));
  elements.forEach((e,i)=>e.style.setProperty('font-size',2*sizes[i]+'px','important'));
 });
 assert(await note.evaluate(e=>e.scrollWidth<=e.clientWidth&&e.getBoundingClientRect().right<=innerWidth));
 await click('#wl-next');
 await page.waitForFunction(()=>!state.activeSession);
 assert.deepEqual(errors,[]);
 console.log('PASS study summary',width);
 await context.close();
}
async function firstGroup(browser){
 const page=await browser.newPage({offline:true,viewport:{width:320,height:568}});
 page.setDefaultTimeout(4000);
 await page.goto(url);
 await page.locator('#pg-start').click();
 await page.locator('#wl-reveal').waitFor();
 const total=await page.evaluate(()=>state.activeSession.lesson.tasks.length);
 for(let i=0;i<total;i++){
  await page.locator('#wl-reveal').click();
  await page.locator('[data-wl-rating=good]').click();
  await page.locator('#wl-next').click();
 }
 const heading=page.locator('#wl-result h2');
 await heading.waitFor();
 assert.equal(await heading.innerText(),'新学了 '+total+' 个词');
 assert.equal(await page.locator('#wl-result-note>span').count(),1);
 assert.equal(await page.locator('#wl-word-review details').count(),total);
 await page.locator('#wl-next').click();
 await page.locator('#wl-shell').waitFor({state:'hidden'});
 assert.match(await page.locator('#pg-home-complete').textContent(),new RegExp('新词 '+total+' /'));
 await page.close();
 console.log('PASS first group and daily progress');
}

async function mixedGroup(browser){
 const page=await browser.newPage({offline:true,viewport:{width:390,height:844}});
 page.setDefaultTimeout(4000);
 await page.goto(url);
 const results=await page.evaluate(async()=>{
  const now=new Date(),dayMs=86400000;
  const record=ms=>({due:new Date(+now-500).toISOString(),lastReviewed:new Date(+now-ms).toISOString(),
   interval:dayMs,lastRating:'good',attempts:2});
  const tasks=['abandon','financial'].map(word=>({id:'word:'+word,kind:'word',word,contentRevision:1,review:true}));
  const skillId='exam-context-account';
  tasks.push({kind:'skill',skillId,id:'skill:'+skillId,word:'account',variant:0,contentRevision:1});
  tasks.push({...tasks[0],repair:true,id:tasks[0].id+':repair'});
  const boundary=[];
  for(const ms of [dayMs-1,dayMs]){
   for(const assisted of [false,true]){
    const copy=structuredClone(state);
    copy.progress.abandon=record(ms);
    const event=applyLearning(copy,tasks[0],{kind:'word',response:'hard',seconds:5,assisted},now);
    boundary.push(event.delayed);
   }
  }
  state.progress.abandon=record(dayMs);
  state.progress.financial=record(dayMs);
  state.skills[skillId]=record(dayMs);
  let active=Study.start(L.create(tasks),'mixed',+now);
  const events=[{kind:'word',response:'hard'},{kind:'word',response:'good',assisted:true},
   {kind:'skill',response:studyQuestion(skillId,0).correct},{kind:'repair',response:'again'}];
  for(const [index,event] of events.entries()){
   const applied=applyLearning(state,tasks[index],{...event,seconds:5},now);
   active=Study.advance(active,active.lesson,{...active.lesson,index:index+1},applied);
  }
  state.activeSession=active;
  await save();
  return {boundary,attempts:state.progress.abandon.attempts};
 });
 assert.deepEqual(results,{boundary:[false,false,true,false],attempts:3});
 for(const mode of ['current','damaged','legacy']){
  if(mode!=='current')await page.evaluate(mode=>{
   const data=JSON.parse(localStorage.getItem(key));
   if(mode==='damaged')data.activeSession.summaryV1.word.clear=10;
   else delete data.activeSession.summaryV1;
   localStorage.setItem(key,JSON.stringify(data));
  },mode);
  await page.reload();
  await page.locator('#pg-start').click();
  const text=await page.locator('#wl-result-note').innerText();
  if(mode==='current'){
   assert.match(text,/费力想起 1 项/);
   assert.match(text,/没想起 1 项/);
   assert.match(text,/答对 1 项/);
  }else assert.match(text,/本组历史统计未细分/);
  assert.equal(await page.evaluate(()=>state.progress.abandon.attempts),3);
 }
 console.log('PASS mixed summary, 24h boundary and older groups');
 await page.close();
}
async function recovery(browser,mode){
 const context=await browser.newContext({offline:true,viewport:{width:320,height:568}});
 const page=await context.newPage();
 page.setDefaultTimeout(4000);
 await page.goto(url);
 await page.evaluate(async()=>{
  const now=Date.now(),day=86400000;
  state.skills['exam-context-account']={due:new Date(now+day).toISOString(),interval:2*day,attempts:3,lastRating:'good',lastReviewed:new Date(now-2*day).toISOString()};
  await save();
  examUI.openContextTransfer(1);
 });
 const confirm=page.locator('.context-confirm');
 await page.locator('.exam-skip').first().click();
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem(key)).contextTransfer);
 if(mode==='race'){
  const other=await context.newPage();
  await other.goto(url);
  await other.evaluate(()=>examUI.openContextTransfer(1));
  await other.locator('.exam-option').nth(await other.evaluate(()=>nextContext().correct)).click();
  await other.locator('.context-confirm').click();
  await other.locator('.exam-result').waitFor();
 }else if(mode==='expired'){
  await page.evaluate(()=>{state.skills['exam-context-account'].lastRating='again';});
 }else if(mode==='saving'){
  await page.evaluate(()=>{
   const write=stateWrites.write;
   stateWrites.write=(...args)=>new Promise(resolve=>{window.finishWrite=()=>resolve(write(...args));});
  });
 }else{
  await page.evaluate(mode=>{
   const set=Storage.prototype.setItem;
   Storage.prototype.setItem=function(k,v){
    Storage.prototype.setItem=set;
    if(mode==='after')set.call(this,k,v);
    throw new DOMException('Injected',mode==='quota'?'QuotaExceededError':'UnknownError');
   };
  },mode);
 }
 await confirm.click();
 if(mode==='saving'){
  await page.keyboard.press('Escape');
  assert(await page.locator('#exam-close').isDisabled());
  assert(await confirm.isDisabled());
  await page.evaluate(()=>{document.querySelector('.context-confirm').click();finishWrite();});
 }else if(mode==='quota'){
  await page.locator('.context-warning').waitFor();
  assert.equal((await read()).length,0);
  assert.equal(await page.locator('.exam-skip').first().getAttribute('aria-checked'),'true');
  await confirm.click();
 }
 if(mode==='saving'||mode==='quota'){
  await page.locator('.exam-result').waitFor();
  const records=await read();
  assert.equal(records.length,1);
  assert.equal(records[0].correct,false);
  assert(await page.evaluate(()=>Date.parse(state.skills['exam-context-account'].due)<=Date.now()));
  assert(await page.evaluate(()=>{
   const route=adaptiveRoute(),practice=skillRoute();
   return route.kind==='practice'&&route.practiceDue===1&&wordPlan().due.length===0
    &&practice.tasks.length===1&&practice.tasks[0].skillId==='exam-context-account'&&practice.tasks[0].review;
  }));
 }else{
  const title=mode==='expired'?'这道题暂不可用':mode==='unknown'?'无法确认保存结果':'该题已有记录';
  await page.getByText(title,{exact:true}).waitFor();
  assert.equal(await confirm.count(),0);
  assert.equal(await page.locator('.exam-result,.context-response').count(),0);
  const records=await read();
  assert.equal(records.length,['race','after'].includes(mode)?1:0);
  if(mode==='race')assert.equal(records[0].correct,true);
 }
 console.log('PASS context recovery',mode);
 await context.close();
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  for(const width of [320,390])await readingAndAssessment(browser,width);
  await firstGroup(browser);
  await mixedGroup(browser);
  for(const width of [320,390,1024])await exercise(browser,width);
  for(const mode of ['quota','saving','race','expired','after','unknown'])await recovery(browser,mode);
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});

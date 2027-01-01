'use strict';
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
const url=pathToFileURL(path.resolve(__dirname,'../dist/index.html')).href;
const start=Date.UTC(2026,11,27,5),day=86400000;

async function setup(browser,width=390,height=844){
 const context=await browser.newContext({offline:true,viewport:{width,height},reducedMotion:'reduce',timezoneId:'Asia/Shanghai'});
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(5500);
 await page.clock.setFixedTime(start);
 await page.goto(url);
 const find=s=>page.locator(s).first();
 const wait=s=>find(s).waitFor();
 const click=s=>find(s).click();
 const back=async selector=>{await page.keyboard.press('Escape');await wait(selector);};
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem(key)).wordRecall);
 const open=async()=>{await click('#pg-tools');await click('#word-recall-start');};
 const target=()=>page.evaluate(()=>{
  const r=state.wordRecall.round,item=r.items[r.index];
  const all=WordWorldWordRecall.catalog(WordWorldExamLibrary,WordWorldReading.usage);
  return all.get(item).cue.target;
 });
 const check=async selector=>{
  await wait(selector);
  const overflow=await find(selector).evaluate(el=>Math.max(el.scrollWidth-el.clientWidth,document.body.scrollWidth-innerWidth));
  assert(overflow<2,selector+' overflow '+overflow+' at '+width);
 };
 const seed=async()=>{
  await page.evaluate(async()=>{
   const bank=WordWorldExamLibrary;
   for(const id of ['benefit','hold','policy','account for']){
    const i=id==='hold'?bank.references(id).findIndex((_,j)=>bank.context(id,j).target==='held'):0;
    state.progress[id]={lastReviewed:new Date().toISOString(),due:new Date(Date.now()+86400000).toISOString(),
     lastRating:id==='benefit'?'again':id==='hold'?'hard':'good',interval:86400000,attempts:1,
     lastCue:WordWorldStudyVocabulary.cueKey(bank.references(id)[i])};
   }
   await save();
  });
  await page.reload();
 };
 const finish=async()=>{assert.deepEqual(errors,[]);await context.close();};
 return {page,find,wait,click,back,open,read,target,check,seed,finish};
}

async function card(browser){
 const {page,find,wait,click,back,check,finish}=await setup(browser,320,568);
 await click('#pg-start');
 assert.equal(await find('#wl-meaning').isVisible(),false);
 await click('#wl-reveal');
 await wait('#wl-meaning');
 assert.equal(await find('#wl-meaning').innerText(),'从……中获益');
 await click('#wl-more summary');
 await click('.wl-compare button');
 const text=await find('#wl-example').innerText();
 assert.match(text,/benefit administration/);
 assert.match(await find('#wl-shell .reading-phrase').innerText(),/福利管理/);
 assert.equal(await find('#wl-meaning').innerText(),'福利，补助');
 await check('#wl-shell');
 const stored=()=>page.evaluate(()=>localStorage.getItem(key));
 const original=await stored();
 assert.equal(await page.locator('#wl-reverse:visible').count(),1);
 await click('#wl-reverse');
 await wait('#wl-reverse-prompt');
 assert.match(await find('#wl-reverse-prompt').innerText(),/福利管理/);
 assert.doesNotMatch(await find('#wl-shell').innerText(),/benefit|administration/i);
 assert.equal(await page.locator('#wl-shell :is(input,.ww-pronunciation,#wl-bookmark,#wl-ratings):visible').count(),0);
 await click('#wl-reverse-help');
 await wait('#wl-reverse-prompt .wl-context-text');
 assert.doesNotMatch(await find('#wl-shell').innerText(),/benefit|administration/i);
 await check('#wl-shell');
 await back('#wl-ratings');
 assert.equal(await find('#wl-example').innerText(),text);
 assert.equal(await stored(),original);
 await click('#wl-cover');
 await wait('#wl-reveal');
 assert.equal(await find('#wl-meaning').isVisible(),false);
 assert.equal(await find('#wl-example').isVisible(),false);
 assert.equal(await find('#wl-ratings').isVisible(),false);
 await back('#wl-ratings');
 assert.equal(await find('#wl-example').innerText(),text);
 await click('[data-wl-rating=again]');
 await click('#wl-next');
 for(let i=0;i<3;i++){
  await click('#wl-reveal');
  await click('[data-wl-rating=good]');
  await click('#wl-next');
 }
 await wait('#wl-reveal');
 await page.reload();
 await click('#pg-start');
 await click('#wl-reveal');
 await wait('#wl-meaning');
 assert.equal(await find('#wl-example').innerText(),text);
 assert.equal(await find('#wl-meaning').innerText(),'福利，补助');
 await click('#wl-next');
 await click('#wl-reveal');
 await click('[data-wl-rating=good]');
 await click('#wl-next');
 await wait('#wl-another');
 assert.equal(await page.evaluate(()=>state.progress.benefit.attempts),1);
 assert.equal(await page.evaluate(()=>state.progress.benefit.lastRating),'again');
 await click('#wl-next');
 await find('#wl-shell').waitFor({state:'hidden'});
 await wait('#pg-start');
 assert.equal(await find('#wr-input').isVisible(),false);
 await page.clock.setFixedTime(start+day+2000);
 await page.reload();
 await click('#pg-start');
 await wait('#wl-reveal');
 await click('#wl-reveal');
 await wait('#wl-meaning');
 assert.equal(await find('#wl-example').innerText(),text);
 assert.equal(await find('#wl-meaning').innerText(),'福利，补助');
 await finish();
 console.log('PASS contextual meaning follows selection through cover, repair, reload and review');
}

async function practice(browser,width,height){
 const {page,find,wait,click,back,open,read,target,check,seed,finish}=await setup(browser,width,height);
 await open();
 assert.equal(await find('#wr-start').isVisible(),false);
 await back('#word-recall-start');
 await back('#pg-start');
 await seed();
 const evidence=()=>page.evaluate(()=>JSON.stringify([state.progress,state.daily,state.evidence,state.paperPractice,state.football,state.activeSession]));
 const before=await evidence();
 await open();
 await check('#pg-body');
 await click('#wr-start');
 await check('#wr-input');
 assert.equal(await target(),'benefit');
 assert.doesNotMatch(await find('#pg-body').innerText(),/benefit/i);
 assert.equal(await page.locator('#pg-body .ww-pronunciation,#pg-body mark').count(),0);
 await click('#wr-check');
 await wait('#wr-status.wr-error');
 assert.equal((await read()).round.answers.length,0);
 await page.fill('#wr-input','ben');
 await click('#wr-hint');
 await wait('.wr-given');
 await page.fill('#wr-input','benef');
 await back('#wr-resume');
 assert.equal((await read()).round.draft,'benef');
 await page.reload();
 await open();
 await click('#wr-resume');
 await wait('.wr-given');
 assert.equal(await find('#wr-input').inputValue(),'benef');
 await page.fill('#wr-input','benefit');
 await page.keyboard.press('Enter');
 await wait('#wr-next');
 assert.match(await find('.wr-verdict').innerText(),/提示后写出/);
 assert.equal(await find('.wr-text mark').textContent(),'benefit');
 await check('#pg-body');
 await click('#wr-next');
 await wait('#wr-input');
 assert.equal(await target(),'held');
 await page.fill('#wr-input','hold');
 await click('#wr-check');
 await wait('#wr-next');
 assert.match(await find('.wr-verdict').innerText(),/词形有差异/);
 await click('#wr-next');
 await click('#wr-pass');
 await click('#wr-next');
 await wait('#wr-input');
 await page.fill('#wr-input',(await target()).toUpperCase()+'.');
 await click('#wr-check');
 await click('#wr-next');
 await wait('#wr-repair');
 await check('#pg-body');
 const first=await read();
 assert.deepEqual(first.round.answers.map(a=>a.outcome),['hint','form','pass','exact']);
 assert.match(await find('.wr-launch').innerText(),/独立写出 1 \/ 4/);
 await click('#wr-repair');
 for(let i=0;i<3;i++){
  await wait('#wr-input');
  assert.equal(await find('#wr-input').inputValue(),'');
  assert.equal(await find('.wr-given').isVisible(),false);
  await page.fill('#wr-input',await target());
  await click('#wr-check');
  await click('#wr-next');
 }
 await wait('#wr-finish');
 assert.equal(await find('#wr-repair').isVisible(),false);
 assert.equal(await page.locator('.wr-recap .wr-correction').count(),3);
 assert.match(await find('.wr-recap').innerText(),/提示后写出[\s\S]*订正时独立写出/);
 assert.deepEqual((await read()).records,first.records);
 assert.match(await find('.wr-launch').innerText(),/当场订正 3 句/);
 await click('#wr-finish');
 await wait('.wr-history');
 assert.equal(await find('#wr-start').isVisible(),false);
 await back('#word-recall-start');
 await back('#pg-tools');
 assert.equal(await evidence(),before);
 await page.clock.setFixedTime(start+day-1);
 await page.reload();
 await open();
 assert.equal(await find('#wr-start').isVisible(),false);
 await page.clock.setFixedTime(start+day);
 await page.reload();
 assert.equal(await find('#practice-caption').innerText(),'4 词待复测');
 await open();
 assert.doesNotMatch(await find('#pg-body').innerText(),/benefit|policy|hold|account for/i);
 assert.equal(await page.locator('.wr-history').count(),0);
 await click('#wr-start');
 for(let i=0;i<4;i++){
  await wait('#wr-input');
  const active=(await read()).round.items[i];
  const prior=first.records[active.word];
  assert.equal(active.key!==prior.key,prior.outcome==='exact');
  await page.fill('#wr-input',await target());
  await click('#wr-check');
  await click('#wr-next');
 }
 await wait('#wr-finish');
 assert.match(await find('.wr-launch').innerText(),/隔日复测 4 句，独立写出 4 句/);
 await click('#wr-finish');
 await wait('.wr-history');
 await back('#word-recall-start');
 await back('#pg-tools');
 await click('[data-view=profile]');
 await click('#my-learning');
 await click('[data-sa-view=ability]');
 assert.match(await find('#sa-word-recall-info').innerText(),/独立写出 4 词，其中 1 词换了例句/);
 await click('#sa-word-recall-open');
 await click('.wr-history summary');
 await check('#pg-body');
 await back('#sa-word-recall-open');
 const backup=await page.evaluate(()=>{
  const copy=structuredClone(Migration.encode(state,null));
  const inspect=()=>Migration.inspectImport(JSON.stringify(copy),words,skills,WordWorldLegacyAbilities,validateExamSave);
  const valid=inspect(),payload=copy.state||copy.data||copy;
  payload.wordRecall.records.benefit.step=20;
  const malformed=inspect().ok;
  delete payload.wordRecall;
  return [valid.ok,valid.state?.wordRecall?.records.benefit?.step,malformed,inspect().ok];
 });
 assert.deepEqual(backup,[true,1,false,true]);
 await finish();
 console.log('PASS masked prompt, hint, form, repair, delayed transfer, history and backup',width,height);
}

async function guided(browser){
 const {page,seed,find,wait,click,check,back,finish}=await setup(browser,320,568);
 await seed();
 await page.evaluate(async()=>{
  state.evidence=[{kind:'word',id:'policy',day:day(),at:state.progress.policy.lastReviewed,
   result:'good',assisted:false,delayed:true,gapMs:86400000}];
  await save();
 });
 await page.reload();
 await click('#pg-tools');
 const recommended=()=>page.locator('.practice-drills .practice-pick:visible');
 assert.equal(await recommended().count(),1);
 assert.match(await find('#word-recall-start').innerText(),/词义.*写/);
 await check('.practice-drills');
 await click('#word-recall-start');
 await click('#wr-start');
 await wait('#wr-input');
 assert.equal(await page.evaluate(()=>state.wordRecall.round.items[0].word),'policy');
 assert.doesNotMatch(await find('#pg-body').innerText(),/policy/i);
 await page.fill('#wr-input','polciy');
 await click('#wr-check');
 await wait('#wr-next');
 await check('.wr-compare');
 assert.match(await find('.wr-verdict').innerText(),/拼写对照/);
 assert.match(await find('.wr-compare').innerText(),/policy/i);
 await back('#wr-resume');
 await back('#word-recall-start');
 assert.equal(await recommended().count(),1);
 assert.match(await find('#word-recall-start').innerText(),/继续/);
 await finish();
 console.log('PASS prompt from spaced meaning recall, spelling comparison and resuming');
}

async function recovery(browser){
 const {page,click,find,wait,read,open,back,seed,finish}=await setup(browser,320,568);
 await seed();
 await open();
 await click('#wr-start');
 await page.fill('#wr-input','benefit');
 await wait('#wr-status:not(:empty)');
 await page.evaluate(()=>{
  const write=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
   if(k===key){
    Storage.prototype.setItem=write;
    throw new DOMException('full','QuotaExceededError');
   }
   return write.call(this,k,v);
  };
 });
 await click('#wr-check');
 await wait('#wr-status.wr-error');
 assert.equal((await read()).round.answers.length,0);
 assert.equal(await find('#wr-input').inputValue(),'benefit');
 assert.equal(await find('.wr-text mark').isVisible(),false);
 await click('#wr-status .wr-secondary');
 await wait('#wr-next');
 assert.equal((await read()).round.answers.length,1);
 await click('#wr-next');
 await wait('#wr-input');
 const other=await page.context().newPage();
 await other.goto(url);
 await other.evaluate(()=>{state.goal=15;return save();});
 await page.fill('#wr-input','hold');
 await back('#wr-status.wr-error');
 assert.equal(await find('#wr-input').inputValue(),'hold');
 assert.equal((await read()).round.draft,'');
 await click('#wr-status .wr-link');
 await click('#wr-status .wr-secondary');
 await wait('#wr-resume');
 await other.close();
 await finish();
 console.log('PASS writing quota, retry, stale tab and discarded input');
}

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  await card(browser);
  await guided(browser);
  for(const [width,height] of [[320,568],[390,844],[844,390],[1024,768]])await practice(browser,width,height);
  await recovery(browser);
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(require('node:path').resolve(__dirname,'../dist/index.html')).href;

const failOnce=page=>page.evaluate(()=>{
  const raw=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
   if(k===key){Storage.prototype.setItem=raw;throw new DOMException('storage','QuotaExceededError');}
   return raw.call(this,k,v);
  };
 });

async function run(browser,width){
 const context=await browser.newContext({offline:true,viewport:{width,height:width===320?568:844},reducedMotion:'reduce'});
 const page=await context.newPage(),errors=[];
 page.setDefaultTimeout(5500);
 page.on('pageerror',err=>errors.push(err.message));
 const find=selector=>page.locator(selector).first();
 const click=selector=>find(selector).click();
 const hidden=selector=>find(selector).waitFor({state:'hidden'});
 const visible=selector=>find(selector).waitFor();
 const back=()=>page.keyboard.press('Escape');
 const data=()=>page.evaluate(()=>JSON.parse(localStorage.getItem(key)));
 const check=async selector=>{
  await visible(selector);
  const box=await find(selector).evaluate(e=>[e.scrollWidth,e.clientWidth,e.getBoundingClientRect().right]);
  assert(box[0]<=box[1]+1&&box[2]<=width+1,selector+' overflows at '+width+' '+box);
 };
 await page.goto(url);
 await check('#today .studio-task');
 await check('#calendar-open');
 await click('#pg-start');
 await visible('#wl-reveal');
 const first=await data();
 const tasks=first.activeSession.lesson.tasks;
 assert(tasks.length>0&&tasks.every(t=>t.kind==='word'));
 const term=tasks[0].word;
 await check('#wl-shell');
 await click('#wl-reveal');
 await visible('#wl-example');
 const sentence=await find('#wl-example').textContent();
 if(term==='benefit')assert.match(await find('.reading-phrase').textContent(),/benefit from.*获益/);
 await click('.wl-expand');
 assert((await find('#wl-example').textContent()).length>sentence.length);
 await click('.wl-expand');
 assert.equal(await find('#wl-example').textContent(),sentence);
 await click('#wl-shell .wl-examples button:last-child');
 const changed=await find('#wl-example').textContent();
 assert.notEqual(changed,sentence);
 await failOnce(page);
 await click('#wl-bookmark');
 await visible('.lookup-alert');
 assert.deepEqual((await data()).savedWords,[]);
 assert.equal(await find('#wl-bookmark').getAttribute('aria-pressed'),'false');
 await click('#wl-bookmark');
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem(key)).savedWords.length===1);
 const stored=await data();
 assert.equal(stored.savedLookups[0].excerpt,changed);
 assert.deepEqual(stored.savedWords,[term]);
 assert(!await page.evaluate(()=>lookupUI.open({term:'book'})));
 await click('[data-wl-rating=hard]');
 await click('#wl-next');
 for(let i=1;i<tasks.length;i++){
  await click('#wl-reveal');
  await click('[data-wl-rating=good]');
  await click('#wl-next');
 }
 await visible('#wl-result h2');
 const before=await data();
 const today=await page.evaluate(()=>day());
 assert.equal(before.daily[today].new,tasks.length);
 assert.equal(before.daily[today].reviews,tasks.length);
 await check('.wl-footer');
 // Failure must leave the completed summary intact. Retry changes the session exactly once.
 await failOnce(page);
 await click('#wl-another');
 await visible('.wl-local-status:not(:empty)');
 assert.deepEqual((await data()).activeSession,before.activeSession);
 await page.getByRole('button',{name:'重试保存'}).click();
 await visible('#wl-reveal');
 const after=await data();
 assert.notEqual(after.activeSession.id,before.activeSession.id);
 assert(after.activeSession.lesson.tasks.every(t=>t.kind==='word'&&!tasks.some(p=>p.word===t.word)));
 assert.deepEqual(after.progress,before.progress);
 assert.deepEqual(after.evidence,before.evidence);
 assert.deepEqual(after.football,before.football);
 await page.reload();
 await click('#pg-start');
 await visible('#wl-reveal');
 assert.equal(await find('#wl-word').innerText(),after.activeSession.lesson.tasks[0].word);
 await back();
 await hidden('#wl-shell');
 await click('#calendar-open');
 await check('#calendar-grid');
 await click('#calendar-prev');
 assert.equal(await find('#calendar-now').isEnabled(),true);
 await click('#calendar-now');
 await click('.calendar-actions button:last-child');
 await visible('#wl-reveal');
 assert.equal(await find('#wl-word').innerText(),term);
 assert.equal(await find('#wl-count').textContent(),'1/1');
 await click('#wl-reveal');
 await click('#wl-next');
 await visible('#wl-result');
 await click('#wl-next');
 await visible('#study-calendar');
 await back();
 await hidden('#study-calendar');
 const replayed=await data();
 for(const prop of ['progress','evidence','activeSession','football','daily','timings'])assert.deepEqual(replayed[prop],after[prop],prop);
 await click('#reading-open');
 await check('.reading-panel');
 await click('.reading-tab:nth-child(2)');
 assert.equal(await find('.reading-term').innerText(),term);
 await click('.reading-swap');
 await click('.reading-lookup');
 await visible('#lookup-dialog');
 await back();
 await hidden('#lookup-dialog');
 await back();
 await hidden('#pg-dialog');
 const read=await data();
 assert.deepEqual(read.progress,after.progress);
 assert.deepEqual(read.activeSession,after.activeSession);
 assert.deepEqual(read.paperPractice,before.paperPractice);
 await click('#pg-tools');
 await check('#pg-extra');
 assert.equal(await find('#skill-start').isDisabled(),true);
 await click('.practice-type');
 await click('.pg-list-row');
 await click('.paper-toolbar .pg-button');
 const answer=await page.evaluate(()=>{
  const group=WordWorldExamLibrary.groups(2025)[1],q=group.questions[0];
  return {id:group.key,wrong:Object.keys(q.options).findIndex(k=>k!==q.answer),right:Object.keys(q.options).indexOf(q.answer)};
 });
 await page.locator('.pg-option').nth(answer.wrong).click();
 await page.waitForFunction(id=>Object.keys(JSON.parse(localStorage.getItem(key)).paperPractice[id]?.answers||{}).length===1,answer.id);
 await page.reload();
 await click('#pg-tools');
 await click('#practice-continue');
 await click('.pg-list-row');
 assert.match(await find('#pg-body .pg-heading').textContent(),/22/);
 for(let i=0;i<3;i++)await page.getByRole('button',{name:'下一题',exact:true}).click();
 await page.getByRole('button',{name:'核对本组答案'}).click();
 await page.getByRole('button',{name:'去补答'}).click();
 assert.match(await find('#pg-body .pg-heading').textContent(),/22/);
 for(let i=0;i<3;i++)await page.getByRole('button',{name:'下一题',exact:true}).click();
 await page.getByRole('button',{name:'核对本组答案'}).click();
 await failOnce(page);
 await page.getByRole('button',{name:'仍然核对'}).click();
 await visible('.paper-save-error');
 assert.equal((await data()).paperPractice[answer.id].checked,false);
 await page.getByRole('button',{name:'仍然核对'}).click();
 await visible('.pg-result');
 const original=(await data()).paperPractice;
 assert.equal(original[answer.id].checked,true);
 await page.getByRole('button',{name:'重做本组'}).click();
 await failOnce(page);
 await page.getByRole('button',{name:'清空并重做'}).click();
 await visible('.paper-save-error');
 await page.getByRole('button',{name:'保留答案'}).click();
 assert.deepEqual((await data()).paperPractice,original);
 await back();
 await back();
 await back();
 await visible('#practice-wrong');
 assert.match(await find('#practice-wrong').textContent(),/1 道/);
 await click('#practice-wrong');
 assert.match(await find('.retry-numbers').innerText(),/第 21 题/);
 await click('.pg-list-row');
 const confirm=page.getByRole('button',{name:'确认答案'});
 assert(await confirm.isDisabled());
 await page.locator('.pg-option').nth(answer.wrong).click();
 await confirm.click();
 assert.match(await find('[data-outcome=wrong]').innerText(),/本次选错/);
 assert.match(await find('[data-outcome=right]').innerText(),/正确选项/);
 await page.getByRole('button',{name:'查看结果'}).click();
 await page.getByRole('button',{name:'只练本轮错题'}).click();
 await page.locator('.pg-option').nth(answer.right).click();
 await confirm.click();
 await page.getByText('这次答对了',{exact:false}).waitFor();
 await page.getByRole('button',{name:'查看结果'}).click();
 assert.match(await find('#pg-body .pg-heading').textContent(),/1 \/ 1/);
 assert.deepEqual((await data()).paperPractice,original);
 assert.deepEqual((await data()).activeSession,after.activeSession);
 assert.deepEqual(errors,[]);
 await context.close();
 console.log('PASS lesson, recovery, history, reading and paper retry',width);
}

async function archive(browser,width){
 const page=await browser.newPage({offline:true,viewport:{width,height:width===320?568:844},reducedMotion:'reduce'});
 page.setDefaultTimeout(4500);
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 const click=selector=>page.locator(selector).first().click();
 await page.goto(url);
 await page.evaluate(async()=>{
  const now=Date.now();
  const rows=[['company','hard'],['benefit','hard'],['company','easy'],['concern','again'],['policy','good'],
   ['concern','easy',true],['case','easy',false,true],['likely','good']];
  for(const [i,[id,result,assisted=false,immediate=false]] of rows.entries()){
   state.evidence.push({kind:'word',id,day:day(),at:new Date(now-20000+i).toISOString(),result,delayed:!immediate,assisted,gapMs:immediate?0:86400000});
   state.progress[id]={lastRating:result,attempts:2,interval:86400000,due:new Date(now+86400000).toISOString(),lastReviewed:new Date(now-20000+i).toISOString()};
  }
  render();
  await save();
 });
 const original=await page.evaluate(()=>JSON.parse(localStorage.getItem(key)));
 await click('[data-view=profile]');
 await click('#my-learning');
 for(const name of ['overview','trend','ability','evidence','review']){
  await click('[data-sa-view='+name+']');
  const viewport=await page.locator('#sheet-content').evaluate(e=>[e.clientWidth,e.scrollWidth]);
  assert(viewport[1]<=viewport[0]+1,name+' width '+viewport);
 }
 assert.deepEqual(await page.locator('.sa-count-list b').allTextContents(),['3','1','1']);
 await click('#sa-reread');
 assert.equal(await page.locator('.reading-term').textContent(),'concern');
 await click('.reading-footer button:last-child');
 assert.equal(await page.locator('.reading-term').textContent(),'benefit');
 await click('.reading-footer button:last-child');
 await page.locator('#sa-review-panel').waitFor();
 const after=await page.evaluate(()=>JSON.parse(localStorage.getItem(key)));
 for(const prop of ['daily','progress','skills','evidence','football','activeSession','timings'])assert.deepEqual(after[prop],original[prop],prop);
 assert.deepEqual(errors,[]);
 console.log('PASS archive and read-only focus',width);
 await page.close();
}

async function midnight(browser){
 const page=await browser.newPage({offline:true,timezoneId:'Asia/Shanghai'});
 await page.clock.install({time:new Date('2026-12-31T15:59:40Z')});
 await page.goto(url);
 await page.locator('#pg-start').click();
 await page.locator('#wl-reveal').waitFor();
 const session=await page.evaluate(()=>state.activeSession);
 await page.clock.fastForward(24000);
 assert.equal(await page.evaluate(()=>day()),'2027-01-01');
 assert.deepEqual(await page.evaluate(()=>state.activeSession),session);
 await page.keyboard.press('Escape');
 await page.locator('#wl-shell').waitFor({state:'hidden'});
 assert.match(await page.locator('#date').innerText(),/1月1日/);
 await page.locator('#calendar-open').click();
 assert.equal(await page.locator('#calendar-grid [aria-current=date]').getAttribute('data-date'),'2027-01-01');
 await page.locator('#calendar-prev').click();
 assert.match(await page.locator('#calendar-title').innerText(),/2026.*12/);
 await page.close();
 console.log('PASS new year and session preservation');
}

async function workload(browser){
 const page=await browser.newPage({offline:true});
 await page.goto(url);
 const result=await page.evaluate(async()=>{
  const today=day(),now=Date.now(),id='exam-context-account';
  const due={due:new Date(now-100).toISOString(),interval:86400000,attempts:1,lastRating:'good',lastReviewed:new Date(now-172800000).toISOString()};
  state.progress.account={...due,due:new Date(now+86400000).toISOString()};
  state.skills[id]=due;
  const route=adaptiveRoute(),practice=skillRoute();
  const skillPlan=plannedLesson(practice);
  state.skills[id]={...due,due:new Date(now+86400000).toISOString()};
  state.adaptiveDays[today].newLimit=1;
  state.daily[today]={new:1,reviews:1,newWords:['account']};
  render();
  await save();
  return {route:route.kind,skills:skillPlan.tasks.map(t=>t.kind),complete:state.adaptiveDays[today].completed,
   ring:$('pg-home-complete').textContent,reminder:reminderState().completed};
 });
 assert.deepEqual(result,{route:'practice',skills:['skill'],complete:true,ring:'新词 1 / 1',reminder:true});
 console.log('PASS workload and reminders');
 await page.close();
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  for(const width of [320,390,1024])await run(browser,width);
  for(const width of [320,390,1024])await archive(browser,width);
  await workload(browser);
  await midnight(browser);
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

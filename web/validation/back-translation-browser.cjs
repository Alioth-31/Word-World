'use strict';
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
const url=pathToFileURL(path.resolve(__dirname,'../dist/index.html')).href;
const zh='近几十年，参与科学研究通常要通过大学一类的机构。';
const en='In recent decades people have come to take part in science through institutions such as universities.';
const revision='Recent decades have seen a shift in the way people take part in scientific research.';

async function setup(browser,width,height,timed=false){
 const context=await browser.newContext({offline:true,viewport:{width,height},reducedMotion:'reduce',timezoneId:'Asia/Shanghai'});
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(5500);
 if(timed)await page.clock.install({time:new Date('2026-12-31T15:59:45Z')});
 await page.goto(url);
 const find=s=>page.locator(s).first();
 const wait=s=>find(s).waitFor();
 const click=s=>find(s).click();
 const back=async selector=>{
  await page.keyboard.press('Escape');
  if(selector)await wait(selector);
 };
 const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem(key))?.backTranslation||{});
 const open=async()=>{await click('#pg-tools');await click('#translation-start');await click('#bt-tab-exam');await wait('#bt-source');};
 const hidden=async()=>{
  await wait('#bt-en');
  assert.equal(await page.locator('#pg-body .bt-english,#pg-body .ww-pronunciation,#pg-body details,#pg-body mark').count(),0);
  const text=await find('#pg-body').textContent();
  for(const phrase of ['Recent decades',en,'such as universities','核心用法','benefit from']){
   assert(!text.includes(phrase),'disclosed '+phrase);
  }
 };
 const check=async selector=>{
  await wait(selector);
  const overflow=await find(selector).evaluate(el=>Math.max(el.scrollWidth-el.clientWidth,document.body.scrollWidth-innerWidth));
  assert(overflow<2,selector+' overflow '+overflow+' at '+width);
 };
 const finish=async()=>{assert.deepEqual(errors,[]);await context.close();};
 return {page,find,wait,click,back,saved,open,hidden,check,finish};
}

async function guidedPractice(browser,width,height){
 const {page,find,click,wait,saved,back,open,check,hidden,finish}=await setup(browser,width,height);
 await open();
 assert.equal(await page.locator('#bt-topic-count').textContent({timeout:1000}),'已完成 0 / 5');
 assert(!(await find('#pg-body').textContent()).includes('Recent decades'));
 assert((await find('.bt-choice').boundingBox()).width>=44);
 await click('#bt-read');
 const sentence=await find('.bt-english').textContent();
 assert.equal(await page.locator('#bt-chunk').count(),1,'the original can be read in groups');
 await click('#bt-chunk');
 assert.equal(await find('#bt-chunk').getAttribute('aria-pressed'),'true');
 assert.equal(await find('.bt-english').textContent(),sentence);
 assert.equal(await find('.bt-chunk').textContent().then(s=>s.trim()),'Recent decades have seen');
 assert.equal(await page.locator('#bt-mask').count(),1,'chunk rehearsal available');
 await click('#bt-mask');
 assert(!/Recent decades|engagement|university/.test(await find('#pg-body').textContent()));
 assert.equal(await page.locator('#pg-body .ww-pronunciation,#pg-body details').count(),0);
 await click('.bt-chunk');
 assert((await find('.bt-chunk').innerText()).includes('Recent decades'));
 assert(!(await find('#pg-body').textContent()).includes('engagement'));
 await click('#bt-mask');
 assert.equal(await find('.bt-english').textContent(),sentence);
 assert.equal(await page.locator('#pg-body .ww-pronunciation').count(),1);
 assert.deepEqual(await saved(),{});
 await check('#pg-body');
 await page.fill('#bt-zh',zh);
 await click('#bt-translate');
 await hidden();
 const attempt=sentence.replace('have seen','saw').replace('only ','');
 await page.fill('#bt-en',attempt);
 await click('#bt-compare');
 await wait('#bt-note');
 assert.equal(await find('.bt-expression .bt-english').innerText(),'have seen');
 assert.equal(await find('#bt-change-position').textContent(),'2 / 2');
 assert.match(await find('.bt-coach').innerText(),/语气/);
 await find('.bt-pair').focus();
 await page.keyboard.press('ArrowLeft');
 assert.equal(await find('#bt-change-position').textContent(),'1 / 2');
 await click('#bt-next-change');
 assert.equal(await find('#bt-change-position').textContent(),'2 / 2');
 assert.equal(await find('.bt-original mark[data-current]').textContent(),'only');
 await click('.bt-original mark');
 assert.equal(await find('#bt-change-position').textContent(),'1 / 2');
 await click('#bt-next-change');
 if(height>=700){
  await page.evaluate(()=>window.scrollTo(0,0));
  const action=await find('#bt-rewrite').boundingBox();
  assert(action.y>=0&&action.y+action.height<=height,'rewrite available without scrolling');
 }
 await check('#pg-body');
 await click('#bt-keep');
 await click('#bt-drill');
 await wait('#bt-gap');
 const durable=await saved();
 assert.equal(durable['2025:46'].note,'have seen');
 assert(!(await find('#pg-body').textContent()).includes('have seen'));
 assert.equal(await page.locator('#pg-body .ww-pronunciation,#bt-note,#bt-en').count(),0);
 await page.fill('#bt-gap','has seen');
 await click('#bt-check');
 await wait('#bt-again');
 assert.match(await find('#bt-gap-result').innerText(),/have seen/);
 await click('#bt-again');
 assert.equal(await find('#bt-gap').inputValue(),'');
 assert(!(await find('#pg-body').textContent()).includes('have seen'));
 await page.fill('#bt-gap','have seen');
 await page.keyboard.press('Enter');
 await wait('#bt-gap-result');
 assert.match(await find('#bt-gap-result').innerText(),/一致/);
 await check('#pg-body');
 await back('#bt-note');
 assert.equal(await find('#bt-change-position').textContent(),'2 / 2');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'bt-drill');
 assert.deepEqual(await saved(),durable);
 await click('#bt-rewrite');
 await hidden();
 await page.fill('#bt-en',sentence);
 await click('#bt-compare');
 await wait('#bt-previous-version');
 assert.equal(await page.locator('.bt-original mark[data-current]').count(),0);
 await page.fill('#bt-note','先记下这个搭配');
 await click('#bt-previous-version');
 assert.equal(await find('#bt-change-position').textContent(),'2 / 2');
 assert.equal(await find('.bt-original>p').textContent(),attempt);
 await click('#bt-source-version');
 assert.equal(await find('.bt-original>p').textContent(),sentence);
 assert.equal(await find('#bt-note').inputValue(),'先记下这个搭配');
 await click('#bt-complete');
 await wait('#bt-records');
 assert.equal((await saved())['2025:46'].last,attempt);
 assert.equal(await find('#bt-topic-count').innerText(),'已完成 1 / 5');
 await click('#bt-records');
 await click('#bt-filter-notes');
 assert.equal(await find('#bt-note-practice').count(),1);
 await click('#bt-note-practice');
 await wait('#bt-gap');
 assert(!(await find('#pg-body').textContent()).includes('have seen'));
 await back('#bt-note-practice');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'bt-note-practice');
 assert.equal((await saved())['2025:46'].stage,'done');
 await finish();
 console.log('PASS guided reading, paired comparison, expression recall and revision',width,height);
}

async function draftIsolation(browser){
 const {page,click,open,wait,hidden,saved,finish}=await setup(browser,390,844);
 await open();
 await click('#bt-direct');
 await hidden();
 assert.equal((await saved())['2025:46']?.stage,'recall','a direct start survives an immediate reload');
 await page.reload();
 await open();
 await click('#bt-resume');
 await hidden();
 await page.fill('#bt-en',en);
 await click('#bt-compare');
 await wait('#bt-note');
 await page.evaluate(()=>{
  const set=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
   if(k===key){Storage.prototype.setItem=set;throw new DOMException('full','QuotaExceededError');}
   return set.call(this,k,v);
  };
 });
 await page.fill('#bt-note','暂未写入的笔记');
 await click('#bt-drill');
 await wait('#bt-status.bt-error');
 assert.equal(await page.evaluate(()=>state.backTranslation['2025:46'].note),'');
 assert.equal((await saved())['2025:46'].note,'');
 assert.equal(await page.inputValue('#bt-note'),'暂未写入的笔记');
 await click('.bt-saving-actions .bt-secondary');
 await wait('#bt-gap');
 assert.equal((await saved())['2025:46'].note,'暂未写入的笔记');
 await finish();
 console.log('PASS direct recall recovery and unsaved note isolation');
}

async function roundTrip(browser,width,height){
 const {page,find,click,wait,saved,back,open,check,hidden,finish}=await setup(browser,width,height);
 const evidence=()=>page.evaluate(()=>JSON.stringify([state.progress,state.evidence,state.daily,state.football,state.paperPractice,state.activeSession,state.timings]));
 const before=await evidence();
 await open();
 await check('#pg-body');
 assert.equal(await page.locator('#bt-source option').count(),28);
 await page.selectOption('#bt-source','2012');
 await page.locator('.bt-choice').nth(3).click();
 await click('#bt-read');
 await click('.bt-more summary');
 const target=await find('.bt-english').textContent();
 assert.equal(await find('.bt-more mark').textContent(),target);
 assert((await find('.bt-more p').textContent()).length>target.length);
 await back('#bt-source');
 await page.selectOption('#bt-source','2025');
 await click('#bt-read');
 await click('#bt-translate');
 await wait('#bt-status.bt-error');
 await page.fill('#bt-zh',zh);
 await click('#bt-translate');
 await hidden();
 assert.equal(await find('.bt-chinese').textContent(),zh);
 await click('#bt-compare');
 await wait('#bt-status.bt-error');
 await page.fill('#bt-en',en);
 await check('#pg-body');
 await back('#bt-resume');
 assert.equal((await saved())['2025:46'].en,en);
 await page.reload();
 await open();
 await click('#bt-resume');
 await hidden();
 assert.equal(await find('#bt-en').inputValue(),en);
 await click('#bt-compare');
 await wait('#bt-note');
 await check('#pg-body');
 assert.equal(await find('.bt-response p').textContent(),en);
 assert(await page.locator('.bt-original .bt-english mark').count()>0);
 assert(await page.locator('.bt-response mark').count()>0);
 await page.fill('#bt-note','核心用法');
 await click('#bt-rewrite');
 await hidden();
 assert.equal(await find('#bt-en').inputValue(),'');
 await page.fill('#bt-en',revision);
 await click('#bt-compare');
 await wait('#bt-note');
 assert.equal(await find('#bt-note').inputValue(),'核心用法');
 assert((await find('#pg-body').textContent()).includes(en));
 await click('#bt-complete');
 await wait('#bt-records');
 const data=await saved();
 assert.equal(data['2025:46'].stage,'done');
 assert.equal(data['2025:46'].last,en);
 assert.equal(data['2025:46'].en,revision);
 await back('#translation-start');
 await back('#pg-tools');
 assert.equal(await evidence(),before);
 await click('[data-view=profile]');
 await click('#my-learning');
 await click('[data-sa-view=ability]');
 assert.match(await find('#sa-translation-count').innerText(),/1 句已完成/);
 await click('#sa-translation-open');
 await click('.bt-history-item');
 await wait('#bt-note');
 await back('.bt-history-item');
 await back('#sa-translation-open');
 assert.equal(await find('[data-sa-view=ability]').getAttribute('aria-pressed'),'true');
 const backup=await page.evaluate(()=>{
  const copy=structuredClone(Migration.encode(state,null));
  const inspect=()=>Migration.inspectImport(JSON.stringify(copy),words,skills,WordWorldLegacyAbilities,validateExamSave);
  const valid=inspect();
  const payload=copy.state||copy.data||copy;
  payload.backTranslation['2025:46'].en=11;
  return [valid.ok,valid.state?.backTranslation?.['2025:46']?.en,inspect().ok];
 });
 assert.deepEqual(backup,[true,revision,false]);
 await finish();
 console.log('PASS back translation, privacy, rewrite, history and backup',width,height);
}

async function shortReading(browser){
 const {page,find,click,wait,back,check,saved,hidden,finish}=await setup(browser,320,568);
 await click('#pg-tools');
 await click('#translation-start');
 await wait('#bt-tab-short[aria-pressed=true]');
 await check('#pg-body');
 assert.equal(await page.locator('#bt-source option').count(),10);
 assert.equal(await page.locator('.bt-choice').count(),6);
 await click('#bt-tab-saved');
 await wait('#bt-tab-saved[aria-pressed=true]');
 await click('#bt-tab-short');
 await click('#bt-direct');
 await hidden();
 assert(!/complain|plastic/i.test(await find('#pg-body').textContent()));
 await page.fill('#bt-en','People often say plastic lasts too long.');
 // A press blurs the textarea before the click lands. The submit button
 // must stay under the pointer until release, even at keyboard height.
 const submit=find('#bt-compare');
 await submit.scrollIntoViewIfNeeded();
 const point=await submit.boundingBox();
 await page.mouse.move(point.x+point.width/2,point.y+point.height/2);
 await page.mouse.down();
 assert.equal((await submit.boundingBox()).y,point.y);
 await page.mouse.up();
 await click('#bt-keep');
 await wait('#bt-status:not(:empty)');
 assert.equal(await find('#bt-note').inputValue(),'complain that');
 await click('#bt-keep');
 assert.equal(await find('#bt-note').inputValue(),'complain that');
 await click('#bt-complete');
 await wait('#bt-records');
 const records=Object.values(await saved());
 assert.equal(records.length,1);
 assert.equal(records[0].note,'complain that');
 assert.equal(records[0].reference,true);
 assert.equal(await find('.bt-choice[aria-pressed=true]').innerText(),'2');
 await click('#bt-records');
 await click('#bt-filter-pending');
 assert.equal(await page.locator('.bt-history-item').count(),0);
 await click('#bt-filter-notes');
 assert.equal(await find('.bt-more[open] p').innerText(),'complain that');
 await click('.bt-history-item');
 await wait('#bt-note');
 await back('#bt-filter-notes[aria-pressed=true]');
 await page.reload();
 await click('[data-view=profile]');
 await click('#sheet-settings-tab');
 const backup=await page.evaluate(()=>{
  const copy=structuredClone(Migration.encode(state));
  delete copy.state.backTranslation;
  return JSON.stringify(copy);
 });
 await page.setInputFiles('#backup-file',{name:'earlier.json',mimeType:'application/json',buffer:Buffer.from(backup)});
 await wait('#backup-preview');
 assert.match(await find('#backup-preview-summary').textContent(),/回译记录 1 → 0/);
 await back('#my-settings-panel');
 assert.deepEqual(Object.values(await saved()),records);
 await finish();
 console.log('PASS short passage translation, expression notebook and recovery preview');
}

async function practiceFromStudy(browser){
 const {page,find,click,wait,back,open,hidden,saved,finish}=await setup(browser,390,844);
 await click('#pg-start');
 await click('#wl-reveal');
 const term=await find('#wl-word').innerText();
 assert.equal(await find('#translation-start').isVisible(),false);
 await click('#wl-bookmark');
 await wait('#wl-bookmark[aria-pressed=true]');
 await click('[data-wl-rating=hard]');
 await click('#wl-next');
 await wait('#wl-reveal');
 await back();
 await find('#wl-shell').waitFor({state:'hidden'});
 const before=await page.evaluate(()=>JSON.stringify([state.activeSession,state.evidence,state.savedWords,state.football]));
 await open();
 for(const tab of ['today','saved']){
  await click('#bt-tab-'+tab);
  assert.equal(await find('#bt-source').inputValue(),term);
  assert.equal(await page.locator('#bt-direct').count(),0);
 }
 await click('#bt-read');
 const cue=await find('.bt-english').innerText();
 assert.equal(await page.locator('#bt-reference').count(),0);
 assert(cue.toLowerCase().includes(term));
 await page.fill('#bt-zh','把这一句的意思写下来。');
 await click('#bt-translate');
 await hidden();
 assert(!(await find('#pg-body').textContent()).includes(term));
 await page.fill('#bt-en','A possible translation.');
 await click('#bt-compare');
 await wait('#bt-note');
 assert.equal(await find('.bt-original>p').textContent(),cue);
 await click('#bt-schedule');
 await wait('.bt-message');
 assert.equal(Object.values(await saved())[0].term,term);
 await click('#bt-records');
 await click('.bt-delete .bt-link');
 await back('.bt-history-item');
 assert.equal(await page.locator('.bt-danger').count(),0);
 await click('.bt-delete .bt-link');
 await click('.bt-delete .bt-danger');
 await wait('.bt-message');
 assert.deepEqual(await saved(),{});
 await back('#translation-start');
 await back('#pg-tools');
 assert.equal(await page.evaluate(()=>JSON.stringify([state.activeSession,state.evidence,state.savedWords,state.football])),before);
 await finish();
 console.log('PASS study and favorite source, scheduling, deletion, independent study group');
}

async function rollover(browser){
 const {page,find,click,wait,back,open,hidden,saved,finish}=await setup(browser,390,844,true);
 await open();
 await click('#bt-read');
 await page.fill('#bt-zh',zh);
 await click('#bt-postpone');
 await wait('#bt-resume');
 assert.equal((await saved())['2025:46'].due,'2027-01-01');
 assert.equal(await find('.bt-choice[aria-pressed=true]').innerText(),'47');
 await page.clock.fastForward(20000);
 assert.match(await find('#bt-resume').innerText(),/待回译/);
 await back('#translation-start');
 await back('#pg-tools');
 assert.equal(await find('#practice-caption').innerText(),'1 句待回译');
 await open();
 await click('#bt-resume');
 await hidden();
 assert.equal(await find('.bt-chinese').textContent(),zh);
 await finish();
 console.log('PASS scheduled recall across midnight');
}

async function failures(browser){
 const {page,find,click,wait,open,back,hidden,saved,finish}=await setup(browser,320,568);
 await open();
 await click('#bt-direct');
 await hidden();
 assert.match(await find('.bt-chinese').innerText(),/近几十年/);
 await page.fill('#bt-en',en);
 await wait('#bt-status:not(:empty)');
 await page.evaluate(()=>{
  const set=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
   if(k===key){Storage.prototype.setItem=set;throw new DOMException('full','QuotaExceededError');}
   return set.call(this,k,v);
  };
 });
 await click('#bt-compare');
 await wait('#bt-status.bt-error');
 assert.equal((await saved())['2025:46'].stage,'recall');
 assert.equal(await find('#bt-en').inputValue(),en);
 await click('.bt-saving-actions .bt-secondary');
 await wait('#bt-note');
 assert.equal((await saved())['2025:46'].stage,'compare');
 const other=await page.context().newPage();
 await other.goto(url);
 await other.evaluate(()=>{state.goal=15;return save();});
 await page.fill('#bt-note','刚写的笔记');
 await back('#bt-status.bt-error');
 assert.equal((await saved())['2025:46'].note,'');
 assert.equal(await find('#bt-note').inputValue(),'刚写的笔记');
 await click('.bt-saving-actions .bt-link');
 await click('.bt-saving-actions .bt-danger');
 await wait('#bt-resume');
 await other.close();
 await finish();
 console.log('PASS reference prompt, quota retry, stale writer and explicit discard');
}

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  await draftIsolation(browser);
  for(const [w,h] of [[320,568],[390,844],[844,390],[1024,768]])await guidedPractice(browser,w,h);
  for(const [width,height] of [[320,568],[390,844],[844,390],[1024,768]])await roundTrip(browser,width,height);
  await shortReading(browser);
  await practiceFromStudy(browser);
  await rollover(browser);
  await failures(browser);
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

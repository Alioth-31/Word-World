'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(require('node:path').resolve(__dirname,'../dist/index.html')).href;

async function check(browser,width,height,motion){
 const page=await browser.newPage({offline:true,hasTouch:true,viewport:{width,height},reducedMotion:motion});
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.setDefaultTimeout(6500);
 const find=selector=>page.locator(selector).first();
 const click=selector=>find(selector).click();
 const fits=async selector=>{
  await find(selector).waitFor();
  const bounds=await find(selector).evaluate(el=>{
   const box=el.getBoundingClientRect();
   return [box.left,box.right,el.scrollWidth-el.clientWidth];
  });
  assert(bounds[0]>=-1&&bounds[1]<=width+1&&bounds[2]<=1,selector+' at '+width+': '+bounds);
 };
 const reset=async()=>{
  await page.evaluate(()=>localStorage.clear());
  await page.reload();
 };
 try{
  await page.goto(url);
  await click('[data-view=library]');
  await click('#library-papers');
  await page.locator('.pg-catalog-rows .pg-list-row').nth(1).click();
  await fits('.paper-reader');
  // Let the reader and toolbar finish entering before setting the reading
  // position. Otherwise scroll anchoring moves it before pointerdown.
  await page.evaluate(()=>Promise.all(document.getAnimations()
   .filter(a=>['roadmap-enter','rise-in'].includes(a.animationName))
   .map(a=>a.finished.catch(()=>{}))));
  await page.evaluate(()=>window.scrollTo(0,460));
  await page.waitForFunction(()=>parseInt(document.querySelector('#pg-step .paper-index').textContent)>0);
  const position=await page.evaluate(()=>window.scrollY);
  await click('.paper-toolbar .pg-button');
  await click('[data-choice="B"]');
  await click('.paper-reference summary');
  await page.evaluate(()=>window.scrollTo(0,750));
  await click('.paper-reference summary');
  await page.waitForFunction(()=>window.scrollY===0);
  assert.equal(await find('[data-choice="B"]').getAttribute('aria-pressed'),'true');
  await click('#pg-close');
  assert.equal(await page.evaluate(()=>window.scrollY),position);

  await reset();
  await page.evaluate(()=>{
   state.daily[day()]={new:4,reviews:11,newWords:[]};
   state.lastCheckinPrompt=day();
   render();
  });
  await click('#daily-checkin');
  const designs=new Set();
  for(const button of await page.locator('.checkin-palette button').all()){
   await button.click();
   assert.equal(await button.getAttribute('aria-pressed'),'true');
   const img=await find('.checkin-image').evaluate(async image=>{
    await image.decode();
    return [image.naturalWidth,image.naturalHeight,image.src];
   });
   assert.deepEqual(img.slice(0,2),[1080,1350]);
   designs.add(img[2]);
  }
  assert.equal(designs.size,3);
  await fits('.checkin-actions');
  const png=await find('.checkin-image').getAttribute('src');
  const [download]=await Promise.all([page.waitForEvent('download'),click('.checkin-actions button:last-child')]);
  const bytes=await fs.readFile(await download.path());
  assert(bytes.equals(Buffer.from(png.split(',')[1],'base64')));
  await download.delete();
  await click('.checkin-close');

  await click('[data-view=profile]');
  await click('#my-learning');
  await click('.ww-week-col');
  const chart=find('#sa-chart');
  await fits('#sa-chart');
  assert.equal(await chart.getAttribute('aria-valuenow'),'1');
  await chart.press('End');
  assert.match(await chart.getAttribute('aria-valuetext'),/新词 4 · 复习 7/);
  await click('[data-sa-period="30"]');
  assert.equal(await chart.getAttribute('aria-valuenow'),'30');
  await click('#sa-previous-day');
  assert.equal(await chart.getAttribute('aria-valuenow'),'29');
  await chart.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  const box=await chart.boundingBox(),y=box.y+box.height/2;
  await page.mouse.move(box.x+4,y);
  await page.mouse.down();
  await page.mouse.move(box.x+box.width*.55,y,{steps:6});
  await page.mouse.up();
  assert.equal(await chart.getAttribute('aria-valuenow'),'17');
  await click('[data-sa-period="7"]');
  assert.equal(await chart.getAttribute('aria-valuenow'),'7');
  if(motion==='reduce')assert.equal(await find('.sa-bar').evaluate(el=>getComputedStyle(el).animationName),'none');

  await reset();
  await click('[data-view=profile]');
  await click('#vocab-size-open');
  await click('.vs-mode');
  await click('.vs-quiet');
  await fits('.vs-question-meta');
  await fits('.vs-options');
  assert(await find('.vs-clock').evaluate(el=>el.getBoundingClientRect().bottom<innerHeight));
  if(motion==='no-preference'){
   await find('.vs-clock.vs-urgent').waitFor({timeout:14000});
   await find('.vs-clock.vs-overtime').waitFor({timeout:8500});
   await click('.vs-choice');
   await find('.vs-clock:not(.vs-overtime)').waitFor();
   assert.equal(await find('#vocab-size-step').innerText(),'第 2 题');
  }

  await reset();
  await click('[data-view=profile]');
  await click('#my-club');
  assert.equal(await find('.sheet-profile-tabs').isVisible(),false);
  await click('#my-collection');
  await click('#fc-pack-match');
  await fits('#fc-dialog');
  await click('#fc-close');
  await page.evaluate(()=>{
   const F=WordWorldFootball,s=state.football,today=day();
   const previous=new Date(Date.parse(today)-86400000).toISOString().slice(0,10);
   const plan={due:[],freshCount:3,goal:3,learned:0,remaining:1800,costs:{wordReview:15,newWord:35,abilityReview:40,newAbility:40}};
   F.start(s,previous,plan);
   for(const id of ['issue','address','financial'])F.record(s,previous,{id:'word:'+id,kind:'word',fresh:true});
   F.settle(s,today);
   render();
  });
  await click('#my-career');
  await fits('.fc-season-meter');
  await click('#my-collection');
  await click('.fc-pack-row button');
  await find('#fc-opening-done').waitFor();
  await click('#fc-opening-done');
  await click('#fc-collect-tab-cards');
  assert.equal(await page.locator('#fc-collection-list .fc-player-card').count(),3);
  await click('#fc-collect-tab-xi');
  await click('#fc-xi-manual');
  const search=find('#fc-xi-search');
  assert(await search.evaluate(el=>el.clientWidth>180));
  await search.fill('issue');
  await click('#fc-xi-options input');
  assert.match(await find('.fc-lineup-slot.is-word').innerText(),/issue/);
  await click('#my-team');
  await click('#fc-appearance-edit');
  await page.fill('#fc-team-name','Blue Sky');
  await click('.club-palettes button:nth-child(2)');
  await click('#fc-team-save');
  await find('#fc-appearance').waitFor({state:'hidden'});
  assert.equal(await find('.fc-card-top h3').innerText(),'Blue Sky');
  assert.deepEqual(errors,[]);
  console.log('PASS paper position, poster bytes, timeline, timer and club',width,height,motion);
 }finally{await page.close()}
}

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  for(const [width,height] of [[320,568],[844,390],[1024,768]])await check(browser,width,height,'reduce');
  await check(browser,390,844,'no-preference');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});

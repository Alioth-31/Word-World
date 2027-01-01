'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(require('node:path').resolve(__dirname,'../dist/index.html')).href;

async function check(browser,width,height,motion){
 const page=await browser.newPage({offline:true,hasTouch:true,viewport:{width,height},reducedMotion:motion});
 const errors=[];
 page.setDefaultTimeout(6500);
 page.on('pageerror',error=>errors.push(error.message));
 const find=sel=>page.locator(sel).first();
 const tap=sel=>find(sel).tap();
 const layout=async sel=>{
  await find(sel).waitFor();
  const bounds=await find(sel).evaluate(e=>{
   const box=e.getBoundingClientRect();
   return [Math.round(box.left),Math.round(box.right),e.scrollWidth-e.clientWidth];
  });
  assert(bounds[0]>=-1&&bounds[1]<=width+1&&bounds[2]<=1,sel+' at '+width+' '+bounds);
 };
 try{
  await page.goto(url);
  await layout('.studio-task');
  await tap('#pg-start');
  await find('.wl-context').waitFor();
  await page.waitForFunction(()=>document.querySelector('.wl-main').getAnimations().length===0);
  const before=await find('#wl-word').boundingBox();
  await tap('#wl-reveal');
  await layout('#wl-example');
  const phrase=await find('#wl-example').textContent();
  const after=await find('#wl-word').boundingBox();
  assert(Math.abs(before.x-after.x)<2,'word alignment');
  await tap('#wl-cover');
  assert(await find('#wl-explanation').isHidden());
  await tap('#wl-reveal');
  assert.equal(await find('#wl-example').textContent(),phrase);
  await page.evaluate(()=>document.getElementById('wl-example').scrollIntoView({block:'center'}));
  await page.waitForFunction(()=>document.getAnimations().every(a=>a.playState!=='running'));
  const box=await find('#wl-example').boundingBox();
  const x=box.x+box.width*.75,y=Math.max(92,Math.min(height-150,box.y+box.height*.5));
  const cdp=await page.context().newCDPSession(page);
  const gesture=(type,delta=0)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x-delta,y}]});
  await gesture('touchStart');
  await page.waitForTimeout(65);
  await gesture('touchMove',34);
  await page.waitForTimeout(65);
  await gesture('touchMove',103);
  await page.waitForTimeout(40);
  await gesture('touchEnd');
  await cdp.detach();
  await page.waitForFunction(old=>document.getElementById('wl-example').textContent!==old,phrase);
  assert.equal(await find('#wl-example').evaluate(s=>s.style.translate),'');
  // A fling suppresses an immediate synthetic tap in Chromium.
  await page.waitForTimeout(400);
  await tap('#wl-close');
  await find('#wl-shell').waitFor({state:'hidden'});
  for(const dest of ['library','profile','today']){
   await tap(dest==='today'?'#nav-today':'[data-view='+dest+']');
   assert.equal(await page.locator('.sheet-launchers [aria-current=page]').count(),1);
   assert.equal(await find('.sheet-launchers [aria-current=page]').evaluate(b=>b.dataset.view||'today'),dest);
   await layout('.sheet-launchers');
   if(dest==='library'){
    await layout('.ww-library-search');
    await tap('[data-library-scope=all]');
    await layout('#words button');
    await tap('#library-back');
   }else if(dest==='profile'){
    await layout('.ww-personal-main');
    await tap('#sheet-settings-tab');
    await layout('#my-roadmap');
    await tap('#sheet-records-tab');
    await layout('#my-learning');
   }
   if(motion==='reduce')assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
  }
  await tap('#pg-tools');
  await layout('#pg-extra');
  await layout('#dictation-start');
  await tap('#pg-tools-back');
  assert.deepEqual(errors,[]);
  console.log('PASS navigation, reveal and touch gestures',width,height,motion);
 }finally{await page.close();}
}

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  for(const [w,h] of [[320,568],[390,844],[844,390],[1024,768]])await check(browser,w,h,'reduce');
  await check(browser,390,844,'no-preference');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

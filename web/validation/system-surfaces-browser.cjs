'use strict';
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
const url=pathToFileURL(path.resolve(__dirname,'../dist/index.html')).href;

// Synthetic native events and release data. No installer, permission or network access.
function fakeAndroid(cold=false){
 const listeners={},native=window.testNative={listeners,sent:0,settings:0,installs:0,minute:1200,allowed:false,enabled:false};
 const status=async()=>({enabled:native.enabled,allowed:native.allowed,minute:native.minute,scheduled:'',completed:native.done});
 const addListener=async(type,fn)=>{
  (listeners[type]??=[]).push(fn);
  // Android can deliver the restored form before the initial reminder sync finishes.
  if(cold&&type==='appRestoredResult'){
   native.enabled=true;
   queueMicrotask(()=>fn({pluginId:'WordWorldReminders',methodName:'openSettings',success:true,
    data:{enabled:true,hour:'12',minute:'30'}}));
  }
 };
 native.signal=(type,data)=>listeners[type].forEach(fn=>fn(data));
 window.Capacitor={getPlatform:()=>'android',isNativePlatform:()=>true,Plugins:{
  WordWorldNavigation:{addListener,setActive:async data=>{native.nested=data.active;}},
  App:{addListener,getInfo:async()=>({version:'0.9.0',build:'60009'})},
  WordWorldReminders:{
   status,configure:async value=>{Object.assign(native,value);return status();},
   setCompleted:async value=>{native.done=value.completed;native.focus=value.focus;},
   openSettings:async()=>{native.settings++;},
   preview:async()=>{native.sent++;}
  },
  WordWorldUpdater:{
   addListener,restoreDownload:async()=>({ready:false}),
   download:()=>new Promise((resolve,reject)=>{native.finish=resolve;native.fail=reject;}),
   cancelDownload:async()=>{native.fail({code:'CANCELED'});},
   install:async()=>{native.installs++;return {status:'permission'};}
  }
 }};
 window.fetch=async()=>new Response(JSON.stringify({
  schema:1,channel:'stable',packageName:'com.yct.wordworld',version:'0.10.0',versionCode:60010,
  size:12*1024*1024,sha256:'a'.repeat(64),downloadUrls:['https://wwd.yctstudy.xyz/releases/0.10.0/word-world-0.10.0.apk'],
  changelog:['• 在真题伴读中展开上下文，朗读整段。','• 从日历回看学过的词，保留复习计划。','• 错题按原卷整理，支持单独重练。']
 }));
}

async function restoreAfterPermissionChange(browser){
 const page=await browser.newPage({viewport:{width:390,height:844},offline:true});
 page.setDefaultTimeout(5000);
 await page.addInitScript(fakeAndroid,true);
 await page.goto(url);
 await page.locator('#reminder-dialog').waitFor();
 assert.equal(await page.locator('#reminder-hour').inputValue(),'12');
 assert.equal(await page.locator('#reminder-minute').inputValue(),'30');
 assert.match(await page.locator('#reminder-dialog [role=status]').textContent(),/通知已关闭/);
 assert.equal(await page.evaluate(()=>testNative.minute),1200);
 await page.keyboard.press('Escape');
 await page.locator('#reminder-open').click();
 assert.equal(await page.locator('#reminder-hour').inputValue(),'20');
 await page.close();
 console.log('PASS Android notification settings draft after process restart');
}

async function run(browser,width,height){
 const page=await browser.newPage({offline:true,viewport:{width,height}});
 const errors=[];
 page.setDefaultTimeout(5000);
 page.on('pageerror',error=>errors.push(error.message));
 const click=selector=>page.locator(selector).first().click();
 const visible=selector=>page.locator(selector).first().waitFor();
 const hidden=selector=>page.locator(selector).first().waitFor({state:'hidden'});
 const check=async selector=>{
  await visible(selector);
  await page.locator(selector).first().evaluate(e=>Promise.allSettled(e.getAnimations().map(a=>a.finished)));
  const bounds=await page.locator(selector).first().evaluate(e=>{
   const r=e.getBoundingClientRect();
   return [r.x,r.y,r.right,r.bottom,e.scrollWidth-e.clientWidth];
  });
  assert(bounds[0]>=-1&&bounds[1]>=-1&&bounds[2]<=width+1&&bounds[3]<=height+1&&bounds[4]<=1,selector+' at '+width+' '+bounds);
 };
 const gesture=async(cancel=false,right=false)=>{
  await page.evaluate(({cancel,right})=>{
   for(const phase of ['start','progress',cancel?'cancel':'commit']){
    testNative.signal('backGesture',{phase,right,progress:.63});
   }
  },{cancel,right});
  await page.waitForTimeout(280);
  assert.equal(await page.locator('.predictive-back').count(),0);
 };
 await page.addInitScript(fakeAndroid);
 await page.goto(url);
 await check('#app-update-reminder');
 await click('#app-update-details');
 await check('#app-update-dialog');
 await click('#app-update-action');
 await page.waitForFunction(()=>!!testNative.finish);
 await page.evaluate(()=>testNative.signal('downloadProgress',{received:6*1024*1024,total:12*1024*1024}));
 assert.match(await page.locator('#app-update-bytes').textContent(),/50%.*6\.0.*12\.0/);
 await gesture(true);
 await visible('#app-update-dialog');
 await gesture();
 await hidden('#app-update-dialog');
 assert.match(await page.locator('#app-update-details').textContent(),/50%/);
 await click('#app-update-details');
 await click('#app-update-cancel');
 await page.getByText('重新下载',{exact:true}).waitFor();
 await page.evaluate(()=>{testNative.finish=null;});
 await click('#app-update-action');
 await page.waitForFunction(()=>!!testNative.finish);
 await gesture();
 await page.evaluate(()=>{testNative.finish()});
 await page.waitForFunction(()=>document.querySelector('#app-update-details').textContent.includes('可安装'));
 await click('#app-update-details');
 assert.equal(await page.locator('#app-update-action').textContent(),'安装更新');
 assert.equal(await page.evaluate(()=>testNative.installs),0);
 await gesture();
 await click('#app-update-remind-later');
 await hidden('#app-update-reminder');

 await click('[data-view=profile]');
 await click('#sheet-settings-tab');
 await click('#my-roadmap');
 await click('#roadmap-edit');
 await gesture(true,true);
 await visible('#roadmap-form');
 await gesture();
 await visible('#my-roadmap-panel');
 await hidden('#roadmap-form');
 await gesture(false,true);
 await visible('#my-settings-panel');
 await click('#reminder-open');
 await check('#reminder-dialog');
 await click('#reminder-enabled');
 await click('[data-minute="750"]');
 await gesture();
 assert.equal(await page.evaluate(()=>testNative.enabled),false);
 await click('#reminder-open');
 assert.equal(await page.locator('#reminder-hour').inputValue(),'20');
 await click('#reminder-enabled');
 await page.fill('#reminder-hour','29');
 await click('#reminder-dialog [type=submit]');
 assert.equal(await page.evaluate(()=>testNative.enabled),false);
 await click('[data-minute="750"]');
 await click('#reminder-dialog [type=submit]');
 assert.equal(await page.evaluate(()=>testNative.minute),750);
 assert(await page.locator('#reminder-preview').isDisabled());
 await click('#reminder-system');
 await page.evaluate(()=>{testNative.allowed=true;testNative.signal('appStateChange',{isActive:true});});
 await page.waitForFunction(()=>!document.getElementById('reminder-preview').disabled);
 assert.match(await page.locator('#reminder-dialog [role=status]').textContent(),/已开启/);
 await click('#reminder-preview');
 assert.equal(await page.evaluate(()=>testNative.sent),1);
 await gesture();
 const snapshot=await page.evaluate(()=>JSON.stringify(Migration.encode(state,null)));
 await page.setInputFiles('#backup-file',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(snapshot)});
 await check('#backup-preview');
 await gesture();
 await visible('#my-settings-panel');
 await gesture();
 await visible('#my-overview');
 await gesture();
 await hidden('#navigation-sheet');

 const restore=()=>page.evaluate(()=>testNative.signal('appRestoredResult',{
   pluginId:'WordWorldReminders',methodName:'openSettings',success:true,data:{enabled:true,hour:'07',minute:'15'}
 }));
 await restore();
 await visible('#reminder-dialog');
 assert.equal(await page.locator('#reminder-hour').inputValue(),'07');
 assert.equal(await page.locator('#reminder-minute').inputValue(),'15');
 assert.equal(await page.evaluate(()=>testNative.minute),750);
 await gesture();
 await visible('#my-settings-panel');
 await gesture();
 await gesture();
 await hidden('#navigation-sheet');

 await click('[data-view=library]');
 await page.fill('#search','benefit');
 await click('#words .word-row');
 await check('#detail');
 const original=await page.locator('.detail-example .wl-context-text').textContent();
 await click('.detail-example>div:first-child button');
 assert.notEqual(await page.locator('.detail-example .wl-context-text').textContent(),original);
 await click('#detail .detail-actions .lookup-secondary');
 await check('#lookup-dialog');
 await restore();
 await hidden('#reminder-dialog');
 await click('.lookup-tab[data-pos=v]');
 assert.equal(await page.locator('.lookup-pos').count(),1);
 await gesture(false,true);
 await visible('#detail');
 await gesture();
 await visible('#library-results');
 await gesture();
 await visible('#library-home');
 await gesture();
 await hidden('#navigation-sheet');
 await click('#fc-open');
 await check('#fc-dialog');
 await gesture(false,true);
 await hidden('#fc-dialog');
 await click('#fc-appearance-open');
 await check('#fc-appearance');
 await click('[data-fc-kit=away]');
 await page.waitForFunction(()=>state.football.kit==='away'&&!document.getElementById('fc-appearance').inert);
 await visible('#fc-appearance #fc-draft-shirt .fc-shirt-sash');
 await hidden('#fc-appearance #fc-draft-shirt .fc-shirt-stripes');
 await page.fill('#fc-team-name','Forest');
 await click('.club-palettes button:nth-child(2)');
 await page.evaluate(()=>{
  const set=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
   if(k===key){Storage.prototype.setItem=set;throw new DOMException('storage','QuotaExceededError');}
   return set.call(this,k,v);
  };
 });
 await click('#fc-team-save');
 await page.getByText('未能保存球队外观，请重试。',{exact:true}).waitFor();
 assert.equal(await page.evaluate(()=>state.football.appearance.name),'');
 assert.equal(await page.locator('#fc-team-name').inputValue(),'Forest');
 await click('#fc-team-save');
 await hidden('#fc-appearance');
 assert.deepEqual(await page.evaluate(()=>[state.football.appearance.name,state.football.appearance.primary,state.football.kit]),['Forest','#184a83','away']);
 await click('#fc-appearance-open');
 await click('.club-palettes button:nth-child(1)');
 await gesture();
 await hidden('#fc-appearance');
 assert.equal(await page.evaluate(()=>state.football.appearance.primary),'#184a83');
 assert.equal(await page.evaluate(()=>testNative.nested),false);
 assert.deepEqual(errors,[]);
 await page.close();
 console.log('PASS back gestures, notification settings, backup, lookup, update and club preferences',width,height);
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  await restoreAfterPermissionChange(browser);
  for(const [width,height] of [[320,568],[390,844],[844,390],[1024,768]])await run(browser,width,height);
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Checkin = require('../app/js/checkin-share.js');

test('uses actual completed work once per source with a local-calendar streak', () => {
 const state = {
  daily: {
   '2026-12-09': {new:3,reviews:8,newWords:['private-word']},
   '2026-12-07': {new:1,reviews:0},
   '2026-12-05': {new:2,reviews:2}
  },
  evidence: [
   {day:'2026-12-09',kind:'ability',correct:false},
   {day:'2026-12-09',kind:'ability',correct:true},
   {day:'2026-12-09',kind:'ability'},
   {day:'2026-12-09',kind:'word',result:'good'}
  ],
  adaptiveDays: {
   '2026-12-09': {assigned:{a:{done:true},b:{done:false}}},
   '2026-12-08': {assigned:{c:{done:true}}}
  },
  passageGroups: {records:{
   a:{first:{at:'2026-12-08T16:01:00Z'},last:{at:'2026-12-09T09:00:00Z'}},
   d:{first:{at:'2026-12-08T16:04:00Z'}}
  }}
 };
 assert.deepEqual(Checkin.snapshot(state,'2026-12-09','Asia/Shanghai'),{
  date:'2026-12-09',newWords:3,reviews:5,skills:2,passages:2,completed:12,streak:3
 });
});

test('returns no card for a day with no completed activity or an invalid date', () => {
 assert.equal(Checkin.snapshot({adaptiveDays:{'2026-12-09':{completed:true}}},'2026-12-09'),null);
 assert.equal(Checkin.snapshot({daily:{'2026-02-30':{new:1}}},'2026-02-30'),null);
 assert.equal(Checkin.snapshot({daily:{'2024-03-01':{new:1},'2024-02-29':{new:1}}},'2024-03-01').streak,2);
});

const image={name:'word-world-2026-12-09.png',base64:'aGVsbG8=',file:{type:'image/png'}};

test('shares a cache PNG via Capacitor and saves independently to Documents',async()=>{
 const calls=[];
 const capability={isNativePlatform:()=>true,Plugins:{
  Filesystem:{writeFile:async options=>{
   calls.push(['write',options]);
   return {uri:'file:///png.png'};
  }},
  Share:{share:async options=>{calls.push(['share',options]);}}
 }};
 assert.equal(await Checkin.deliver(image,'share',{Capacitor:capability}),'shared');
 assert.equal(calls[0][1].directory,'CACHE');
 assert.deepEqual(calls[1][1].files,['file:///png.png']);
 assert.equal(await Checkin.deliver(image,'save',{Capacitor:capability}),'saved');
 assert.equal(calls[2][1].directory,'DOCUMENTS');
 assert.match(calls[2][1].path,/^Word World\/word-world-2026-12-09-\d+\.png$/);
});

test('uses browser file sharing when available and downloads otherwise',async()=>{
 const calls=[];
 const fileNavigator={
  canShare:({files})=>files[0]===image.file,
  share:async options=>{calls.push(options.files[0]);}
 };
 assert.equal(await Checkin.deliver(image,'share',{navigator:fileNavigator}),'shared');
 assert.deepEqual(calls,[image.file]);
 const download=img=>calls.push(img.name);
 assert.equal(await Checkin.deliver(image,'share',{navigator:{},download}),'downloaded');
 assert.equal(await Checkin.deliver(image,'save',{navigator:fileNavigator,download}),'downloaded');
 assert.deepEqual(calls.slice(1),[image.name,image.name]);
});

test('a canceled share does not trigger a browser download, and a refused native save falls back to the system chooser',async()=>{
 const share=async()=>{throw Object.assign(new Error('aborted'),{name:'AbortError'});};
 const download=()=>assert.fail('canceled sharing must not initiate download');
 assert.equal(await Checkin.deliver(image,'share',{navigator:{share,canShare:()=>true},download}),'canceled');
 const writes=[];
 const native={isNativePlatform:()=>true,Plugins:{
  Filesystem:{writeFile:async options=>{
   writes.push(options.directory);
   if(options.directory==='DOCUMENTS')throw new Error('permission denied');
   return {uri:'file:///png.png'};
  }},
  Share:{share:async()=>{throw new Error('Share canceled');}}
 }};
 assert.equal(await Checkin.deliver(image,'save',{Capacitor:native}),'canceled');
 assert.deepEqual(writes,['DOCUMENTS','CACHE']);
});

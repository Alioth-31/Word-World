'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),P=require('../app/js/study-path.js');
const g=[{id:'a',cards:[{term:'maintain',meaning:'坚持认为'}]},{id:'b',cards:[{term:'maintain',meaning:'坚持认为'},{term:'maintain',meaning:'维持'}]}];
test('unfinished group, due group, due base, then new group',()=>{assert.equal(P.next(g,{},3,0).kind,'base');assert.equal(P.next(g,{},0,0).group.id,'a');assert.equal(P.next(g,{b:{complete:false}},3,0).group.id,'b');assert.equal(P.next(g,{b:{complete:true,due:new Date(0).toISOString()}},3,0).group.id,'b');});
test('same contextual target shares retrieval history, distinct meanings remain separate',()=>{const r={};P.record(r,g[0].cards[0],'a',true,1000);P.record(r,g[1].cards[0],'b',false,2000);P.record(r,g[1].cards[1],'b',true,3000);assert.equal(Object.keys(r).length,2);assert.equal(r[P.key(g[0].cards[0])].attempts,2);assert.equal(P.summary(g,{a:{first:{}}},r).correct,1);assert.equal(P.summary(g,{a:{first:{}}},r).complete,1);});
test('related passage lookup is case insensitive and respects base form',()=>{assert.equal(P.related([{id:'c',cards:[{term:'conducted',base:'conduct'}]}],'Conduct').length,1);});

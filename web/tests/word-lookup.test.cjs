'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const D=require('../app/js/word-lookup.js');

test('selection preserves words and short phrases, trimming only surrounding punctuation',()=>{
 assert.equal(D.term(' “in the face of,” '),'in the face of');
 assert.equal(D.term('children’s'),'children’s');
 assert.equal(D.term('14.5'),'');
 assert.equal(D.term('an entire paragraph is longer than a short phrase'),'');
});

test('direct entries and verified inflections keep their own part of speech',()=>{
 const lookup=D.create({
  entries:{saw:[['n','n1']],see:[['v','v1']],address:[['v','v2'],['n','n2']]},
  senses:{n1:['a cutting instrument',[],[],[]],v1:['perceive by sight',['看见'],[],[]],
   v2:['deal with a concern',['处理'],[],[]],n2:['a location',['地址'],[],[]]},
  exceptions:{saw:[['v','see']]}
 });
 assert.deepEqual(lookup('saw').map(group=>group.word),['saw','see']);
 assert.deepEqual(lookup('addressed')[0].senses.map(sense=>sense.pos),['v']);
 assert.deepEqual(lookup('address')[0].senses.map(sense=>sense.pos),['v','n']);
 assert.deepEqual(lookup('unrecorded phrase'),[]);
});

test('saved excerpts are deduplicated without losing their source phrase',()=>{
 const rows=D.saved([{term:'carbon emissions',excerpt:'A passage about carbon emissions.',at:'2026-12-07T10:00:00.000Z'},
  {term:'Carbon emissions',excerpt:'Later',at:'2026-12-07T11:00:00.000Z'},{term:'$$$'}]);
 assert.equal(rows.length,1);
 assert.equal(rows[0].excerpt,'A passage about carbon emissions.');
});

test('bundled Princeton definitions and Chinese lemmas share the correct sense IDs',()=>{
 const asset=require('../data/word-lookup.json');
 const lookup=D.create(asset);
 assert.ok(Object.keys(asset.entries).length>10000);
 const benefit=lookup('benefit').flatMap(group=>group.senses);
 assert.ok(benefit.some(row=>row.pos==='n'&&row.chinese.includes('利益')));
 assert.ok(benefit.some(row=>row.pos==='v'&&row.chinese.length));
 assert.ok(lookup('grammar school')[0].senses.every(row=>row.definition));
 assert.ok(lookup('found').some(group=>group.word==='find'));
});

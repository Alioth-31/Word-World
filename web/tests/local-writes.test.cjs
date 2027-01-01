'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {createWriter} = require('../app/js/local-writes.js');
const {defaults, inspectImport, load, KEY} = require('../app/js/state-migration.js');

test('another instance changing the store invalidates a previously accepted preview', async () => {
    const key = 'active', data = new Map([[key, '{"count":1}'], ['old', 'original']]);
    const storage = {getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k,v)};
    let tail = Promise.resolve();
    const locks = {request: (name, job) => { assert.equal(name, 'word-world:active'); const next = tail.then(job); tail = next.catch(()=>{}); return next; }};
    const first = createWriter({storage, key, locks});
    const second = createWriter({storage, key, locks});
    const previous = second.read();
    await first.write(() => '{"count":2}');
    await assert.rejects(second.write(() => '{"count":3}', {expected:previous, exclusive:true}), {code:'STALE'});
    assert.equal(storage.getItem(key), '{"count":2}');
    assert.equal(storage.getItem('old'), 'original');
    await second.write(() => '{"count":3}', {expected:second.read(), exclusive:true});
    assert.equal(storage.getItem(key), '{"count":3}');
});

test('failure leaves the baseline intact and allows retry', async () => {
    let raw = 'old', full = true;
    const storage = {getItem: () => raw, setItem: (_, value) => {if(full) throw new Error('quota'); raw=value;}};
    const writer = createWriter({storage, key:'active', singleInstance:true});
    await assert.rejects(writer.write(() => 'new', {exclusive:true}), /quota/);
    assert.equal(raw, 'old');
    full = false;
    await writer.write(() => 'new', {exclusive:true});
    assert.equal(raw, 'new');
    const noLock = createWriter({storage, key:'active'});
    await assert.rejects(noLock.write(()=>'other',{exclusive:true}),{code:'NO_LOCK'});
    assert.equal(raw,'new');
});

test('backup inspection returns counts without writing and identifies malformed date or envelope', () => {
    const word = 'financial', words = [{word}], empty = defaults();
    const state = {...empty, savedWords:[word], progress:{[word]:{due:'2026-12-10T00:00:00.000Z'}}};
    assert.deepEqual(inspectImport(JSON.stringify(state), words, [], []).summary, {words:1, saved:1});
    state.progress[word].due = '2026-12-10T00:00:00';
    assert.match(inspectImport(JSON.stringify(state), words, [], []).issues[0], /progress\.financial\.due/);
    assert.equal(inspectImport('{broken', words, [], []).ok, false);
    assert.equal(inspectImport(JSON.stringify({format:'word-world-backup',version:9,...empty}), words, [], []).ok, false);
});

test('opening a damaged local state does not silently erase the damaged record', () => {
    const original = JSON.stringify({...defaults(),progress:{financial:{due:'broken'}}});
    const data = new Map([[KEY,original]]);
    const storage = {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
    assert.equal(load(storage,[{word:'financial'}],[],[]).source,'error');
    assert.equal(data.get(KEY),original);
});

test('a damaged scheduled passage assignment is reported before import', () => {
    const state = {...defaults(),adaptiveDays:{'2026-12-16':{target:600,newLimit:5,assigned:{fault:null}}}};
    const preview=inspectImport(JSON.stringify(state),[],[],[]);
    assert.equal(preview.ok,false);
    assert.match(preview.issues[0],/adaptiveDays\.2026-12-16\.assigned\.fault/);
});

test('a damaged planning ledger is never accepted as the active backup', () => {
    const state = {...defaults(),roadmapLedger:1};
    assert.match(inspectImport(JSON.stringify(state),[],[],[]).issues[0],/roadmapLedger/);
});

test('only quota errors with the original snapshot intact are safe to retry',async()=>{
    let raw='old',mode='before';
    const storage={getItem:()=>raw,setItem(_,value){
        if(mode==='after')raw=value;
        throw Object.assign(new Error('quota'),{name:'QuotaExceededError'});
    }};
    const writer=createWriter({storage,key:'active',singleInstance:true});
    await assert.rejects(writer.write(()=>'next',{exclusive:true}),{code:'QUOTA_UNCHANGED'});
    mode='after';
    await assert.rejects(writer.write(()=>'next',{exclusive:true}),{name:'QuotaExceededError'});
    assert.equal(raw,'next');
    await assert.rejects(writer.write(()=>'duplicate',{exclusive:true}),{code:'STALE'});
});

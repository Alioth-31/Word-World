'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const pages=[['README.md','README.en.md'],['PRIVACY.md','PRIVACY.en.md'],['docs/DATA.md','docs/DATA.en.md'],['web/README.md','web/README.en.md']];
function localTargets(s){return [...s.matchAll(/!?\[[^\]]*\]\(([^\s)]+)(?:\s+"[^"]*")?\)/g)].map(m=>m[1]).filter(x=>! /^(?:https?:|mailto:|data:|#)/.test(x));}
test('bilingual documentation is separate and linked',()=>{for(const [zh,en] of pages){const a=read(zh),b=read(en);assert.match(a,/\[English\]\([^)]*\.en\.md\)/);assert.match(b,/\[简体中文\]\([^)]*\.md\)/);assert.ok(!/\n## English\s*\n/.test(a));assert.ok(!/\n## 简体中文\s*\n/.test(b));}});
test('documented local targets exist inside the repository',()=>{for(const file of pages.flat())for(const link of localTargets(read(file))){const p=path.resolve(root,path.dirname(file),decodeURIComponent(link.split('#')[0]));assert.ok(p.startsWith(root+path.sep),link);assert.ok(fs.existsSync(p),file+': '+link);}});
test('root README links to stable downloads and documents the build output and flow',()=>{
    const stableHeadings=[/^\*\*最新正式版 (\d+\.\d+\.\d+)\*\*/m,/^\*\*Latest stable release (\d+\.\d+\.\d+)\*\*/m];
    const stableVersions=pages[0].map((file,index)=>read(file).match(stableHeadings[index])?.[1]);
    assert.ok(stableVersions[0],'The Chinese README should identify the stable release');
    assert.equal(stableVersions[0],stableVersions[1]);
    assert.ok(read('CHANGELOG.md').split(/\r?\n/).includes(`## ${stableVersions[0]}`));
    for(const file of pages[0]){
        const s=read(file);
        assert.match(s,/\]\(https:\/\/wwd\.yctstudy\.xyz\/download\/\)/);
        assert.match(s,/\]\(https:\/\/github\.com\/Alioth-31\/Word-World\/releases\/latest\)/);
        assert.match(s,/```mermaid\nflowchart LR\n[\s\S]*?\n```/);
        assert.match(s,/npm run preview/);
        assert.match(s,/output\/preview\.html/);
        assert.ok(s.includes('5,530'));
        assert.ok(s.includes('web/dist/index.html'));
    }
});

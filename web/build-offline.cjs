'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=__dirname,repo=path.dirname(root),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const version=JSON.parse(fs.readFileSync(path.join(repo,'package.json'),'utf8')).version;
const escapeHtml=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const mode={licenses:escapeHtml(['LICENSE','app/THIRD_PARTY.txt','app/data/LICENSE-CC-BY-NC-SA-4.0.txt','web/app/assets/LICENSES.txt','web/data/WORDNET-LICENSES.txt'].map(p=>fs.readFileSync(path.join(repo,p),'utf8')).join('\n\n')),badge:'<span class="tag">英语一词汇</span>',key:'ww-v9-preview',seed:'',version};
function data(){const sandbox={window:{}};for(const name of ['vocabulary.js','exam1.js','abilities.js','exam-senses.js'])vm.runInNewContext(fs.readFileSync(path.join(repo,'app/data',name),'utf8'),sandbox,{filename:name,timeout:5000});const w=sandbox.window;if(w.WORD_WORLD_META?.sample!==false)throw Error('Full vocabulary required');const C=require('./app/js/full-catalog.js');C.integrate(w.WORD_WORLD_VOCAB,w.WORD_WORLD_EXAM1,[]);const values={WordWorldFullVocabulary:w.WORD_WORLD_VOCAB,WordWorldFullExam:w.WORD_WORLD_EXAM1,WordWorldLegacyAbilities:w.WORD_WORLD_ABILITIES};return Object.entries(values).map(([k,v])=>'window.'+k+'='+JSON.stringify(v).replace(/</g,'\\u003c')+';').join('\n');}
function expand(file,stack=[]){
 if(stack.includes(file)||! /^(src|app|data|docs)\/[\w./-]+$/.test(file)||file.split('/').includes('..'))throw Error('Invalid include: '+file);
 return read(file).replace(/(?:\/\* @(include|mode|data) ([\w./-]+) \*\/|<!-- @(include) ([\w./-]+) -->|\{\{(mode):([\w./-]+)\}\})/g,(_,t1,v1,t2,v2,t3,v3)=>{
  const type=t1||t2||t3,value=v1||v2||v3;
  if(type==='data'){
   if(value==='data/full-catalog')return data();
   if(value==='data/recordings'){
    const {buildRecordings}=require('./build-recordings.cjs');
    const recordings=buildRecordings(path.join(root,value),path.join(root,'dist','recordings'));
    return 'window.WordWorldRecordings='+JSON.stringify(recordings).replace(/</g,'\\u003c')+';';
   }
   const globals={
    'data/original-vocabulary.json':'WordWorldOriginalVocabulary',
    'data/exam-word-sources.json':'WordWorldExamWordSources',
    'data/back-translation-phrases.json':'WordWorldBackTranslationPhrases',
    'data/back-translation-guides.json':'WordWorldTranslationGuides',
    'data/exam-usage.json':'WordWorldExamUsage',
    'data/reading-phrases.json':'WordWorldReadingPhrases',
    'data/exam-papers.json':'WordWorldExamPapers',
    'data/word-lookup.json':'WordWorldLookupData',
    'data/study-word-bands.json':'WordWorldStudyWordBands'
   };
   if(!Object.hasOwn(globals,value))throw Error('Unknown data source');
   return 'window.'+globals[value]+'='+JSON.stringify(JSON.parse(read(value))).replace(/</g,'\\u003c')+';';
  }
  if(type==='include')return expand(value,[...stack,file]);
  if(!Object.hasOwn(mode,value))throw Error('Unknown mode: '+value);return mode[value];
 });
}
const license=fs.readFileSync(path.join(repo,'app/data/LICENSE-CC-BY-NC-SA-4.0.txt'),'utf8');
const notices=fs.readFileSync(path.join(repo,'app/THIRD_PARTY.txt'),'utf8');
const html=expand('src/index.html').replace('</head>', '<!-- Vocabulary data notices and license\n'+(notices+'\n'+license).replace(/--/g,'- -')+'\n--></head>');
for(const output of [path.join(root,'dist','index.html'),path.join(repo,'output','preview.html')]){fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,html);console.log(output,Buffer.byteLength(html));}

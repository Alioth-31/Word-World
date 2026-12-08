'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dir = process.argv[2];
if (!dir) throw new Error('Pass the local Nation basewords_130 directory.');
const root = path.join(__dirname, '..');
const context = {window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root, 'app/data/vocabulary.js'), 'utf8'), context);
const supplement = require('../web/data/original-vocabulary.json');
const catalog = new Set([...context.window.WORD_WORLD_VOCAB, ...supplement].map(w => w.word.toLowerCase()));
const heads = new Map();
const members = new Map();
for (let band = 1; band <= 20; band++) {
  const text = fs.readFileSync(path.join(dir, 'basewrd' + band + '.txt'), 'utf8');
  for (const line of text.split(/\r?\n/)) {
    const match = /^([ \t]*)([a-z][a-z'-]*)[ \t]+\d+\s*$/i.exec(line);
    if (!match) continue;
    const word = match[2].toLowerCase();
    const target = match[1] ? members : heads;
    if (catalog.has(word) && !target.has(word)) target.set(word, band);
  }
}
const rows = [...catalog].sort().flatMap(word => {
  const band = heads.get(word) ?? members.get(word);
  return band ? [[word, band]] : [];
});
if (rows.length < 4000) throw new Error('Expected coverage from all 20 frequency bands.');
fs.writeFileSync(path.join(root, 'web/data/study-word-bands.json'), JSON.stringify(Object.fromEntries(rows)) + '\n');
console.log('BNC/COCA family band matched for ' + rows.length + '/' + catalog.size + ' catalog entries.');

'use strict';

const fs = require('node:fs');
const path = require('node:path');

// The source collections chain complete Ogg streams. Split them once at build
// time so a tap only reads the selected clip, including in a file:// preview.
function buildRecordings(input, output) {
  const { licenses, sources, clips } = JSON.parse(fs.readFileSync(path.join(input, 'index.json'), 'utf8'));
  const words = Object.create(null);
  fs.mkdirSync(output, { recursive: true });
  const names = new Set();
  let pack, initial, offset = 0;
  function checkEnd() {
    if (pack && offset !== pack.length) throw Error('Unindexed audio in ' + initial + '.ogg');
  }
  for (const [term, role, id, source, title, size, ms, bars] of clips) {
    const name = id + '.ogg';
    const credit = sources[source];
    if (!/^[a-z]/.test(term) || !/^(?:[1-9]\d*|eng-[a-f0-9]{8})\.ogg$/.test(name) || names.has(name)
        || !/^[a-z0-9]{48}$/.test(bars) || !(ms > 0) || !credit?.[0] || !Object.hasOwn(licenses, credit[1]) || !title) {
      throw Error('Invalid recording entry for ' + term);
    }
    if (term[0] !== initial) {
      checkEnd();
      initial = term[0];
      pack = fs.readFileSync(path.join(input, initial + '.ogg'));
      offset = 0;
    }
    const audio = pack.subarray(offset, offset + size);
    if (audio.length !== size || audio.toString('ascii', 0, 4) !== 'OggS'
        || audio.toString('ascii', 28, 36) !== 'OpusHead') {
      throw Error('Invalid Opus recording for ' + term);
    }
    offset += size;
    names.add(name);
    const file = path.join(output, name);
    if (!fs.existsSync(file) || !fs.readFileSync(file).equals(audio)) fs.writeFileSync(file, audio);
    (words[term] ??= []).push({ id, role, source, title, ms, bars });
  }
  checkEnd();
  for (const name of fs.readdirSync(output)) {
    if (/^(?:\d+|eng-[a-f0-9]{8})\.ogg$/.test(name) && !names.has(name)) fs.unlinkSync(path.join(output, name));
  }
  console.log('Pronunciation:', names.size, 'clips for', Object.keys(words).length, 'entries');
  const contexts = JSON.parse(fs.readFileSync(path.join(input, 'contexts.json'), 'utf8'));
  for (const [word, readings] of Object.entries(contexts)) {
    for (const role of Object.values(readings)) {
      if (!words[word]?.some(clip => clip.role === role)) throw Error('Missing pronunciation for ' + word + ' (' + role + ')');
    }
  }
  return { licenses, sources, words, contexts };
}

module.exports = { buildRecordings };

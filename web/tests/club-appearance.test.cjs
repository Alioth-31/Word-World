'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const Club = require('../app/js/club-appearance.js');

test('normalizes saved team names and custom colors without requiring a club profile in older saves', () => {
  assert.deepEqual(Club.normalize(), {name:'', logo:'', primary:'', secondary:''});
  assert.deepEqual(Club.normalize({name:'  词页\n\t 联队\u202e  ', primary:'#aBc123', secondary:'#0099FF', kit:'away'}),
    {name:'词页 联队', logo:'', primary:'#abc123', secondary:'#0099ff'});
  assert.equal(Array.from(Club.normalize({name:'⚽'.repeat(32)}).name).length, 24);
});

test('accepts a bounded PNG crest and drops remote or malformed image and color values from backups', () => {
  const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jc1sAAAAASUVORK5CYII=';
  assert.equal(Club.normalize({logo:png}).logo,png);
  for (const logo of ['https://example.test/badge.png', 'data:image/svg+xml,<svg></svg>', `${png}!`,
    `data:image/png;base64,iVBORw0KGgo${'A'.repeat(450001)}`]) {
    assert.equal(Club.normalize({logo,primary:'var(--surprise)',secondary:'#f00'}).logo,'');
    assert.equal(Club.normalize({primary:'var(--surprise)',secondary:'#f00'}).primary,'');
  }
});

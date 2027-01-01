'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const { screenPoint } = require('../validation/android-touch.cjs');

test('Android taps start at the visible WebView origin, excluding both system bars', () => {
  // 1080 × 2400, with 128 px above the WebView and 63 px below it.
  const view = { screenX: 0, screenY: 128, width: 1080, height: 2209 };
  const button = { x: 343, y: 176, scale: 2.625 };
  assert.deepEqual(screenPoint(view, button), [900, 590]);
  assert.deepEqual(screenPoint({ ...view, height: 1300 }, button), [900, 590]);
});

test('Android taps account for a horizontal inset and reject missing or offscreen coordinates', () => {
  const view = { screenX: 93, screenY: 28, width: 1400, height: 780 };
  assert.deepEqual(screenPoint(view, { x: 100, y: 220, scale: 1.5 }), [243, 358]);
  assert.throws(() => screenPoint(view, { x: 100, y: 520, scale: 1.5 }));
  assert.throws(() => screenPoint({ ...view, screenY: undefined }, { x: 100, y: 12, scale: 2 }));
});

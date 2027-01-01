'use strict';
const assert = require('node:assert/strict');

// ADB takes display pixels. The WebView reports its own physical bounds,
// independent of the status bar, navigation bar and on-screen keyboard.
function screenPoint({ screenX, screenY, width, height }, { x, y, scale }) {
  const dx = Math.round(x * scale), dy = Math.round(y * scale);
  assert(Number.isFinite(screenX) && Number.isFinite(screenY) && scale > 0 &&
    dx >= 0 && dx < width && dy >= 0 && dy < height, 'Invalid WebView touch coordinates');
  return [screenX + dx, screenY + dy];
}

function androidTouch(page, endpoint, shell) {
  async function bounds() {
    const targets = await (await fetch(endpoint + '/json/list')).json();
    const views = targets.filter(t => t.type === 'page' && t.url === page.url())
      .map(t => JSON.parse(t.description)).filter(v => v.attached && v.visible);
    assert.equal(views.length, 1, 'Expected one foreground WebView for the app');
    return views[0];
  }

  async function tap(selector) {
    const target = page.locator(selector).first();
    // Wait for the control to settle and check for overlays without clicking.
    await target.click({ trial: true });
    const view = await bounds();
    const touch = await target.evaluateHandle(el => {
      const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (!el.contains(document.elementFromPoint(x, y))) throw new Error('Control centre is obscured');
      const v = visualViewport;
      const point = { x: x - v.offsetLeft, y: y - v.offsetTop, scale: devicePixelRatio * v.scale };
      const probe = { point, hit: null };
      window.addEventListener('pointerdown', e => {
        probe.hit = e.isTrusted && e.pointerType === 'touch' && el.contains(e.target);
      }, { capture: true, once: true });
      return probe;
    });
    try {
      const [x, y] = screenPoint(view, await touch.evaluate(t => t.point));
      shell('input', 'tap', String(x), String(y));
      await page.waitForFunction(t => t.hit !== null, touch);
      assert(await touch.evaluate(t => t.hit), 'Android touch missed ' + selector + ' at ' + x + ', ' + y);
    } finally {
      await touch.dispose();
    }
  }

  async function back() {
    const { screenY, width, height } = await bounds();
    const y = String(Math.round(screenY + height / 2));
    shell('input', 'swipe', '1', y, String(Math.round(width * 0.6)), y, '310');
  }

  return { tap, back };
}

module.exports = { screenPoint, androidTouch };

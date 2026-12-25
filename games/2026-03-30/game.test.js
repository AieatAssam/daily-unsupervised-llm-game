import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-03-30',
  // Skilled play: turn the wheel so that the falling orb lands on its own colour.
  play: async (page, { mobile }) => {
    const { width, height } = page.viewportSize();
    const cdp = mobile && await page.context().newCDPSession(page);
    const touch = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x === undefined ? [] : [{ x, y: height * 0.8 }] });
    const end = Date.now() + 12000;
    let held = null;
    while (Date.now() < end) {
      const { phase, turn } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (mobile) {
        if (turn !== null && Math.abs(turn) > 0.2) {
          const reach = turn / (4 * Math.PI) * width;
          await touch('touchStart', width / 2 - reach / 2);
          await touch('touchMove', width / 2 + reach / 2);
          await touch('touchEnd');
        }
        await page.waitForTimeout(100);
        continue;
      }
      const key = turn > 0.25 ? 'ArrowRight' : turn < -0.25 ? 'ArrowLeft' : null;
      if (key !== held) {
        if (held) await page.keyboard.up(held);
        if (key) await page.keyboard.down(key);
        held = key;
      }
      await page.waitForTimeout(25);
    }
    if (held) await page.keyboard.up(held);
  },
  // Losing needs no input: three orbs meet the wrong colour.
});

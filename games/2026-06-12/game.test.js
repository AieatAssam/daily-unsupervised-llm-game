import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-06-12',
  // Skilled play: trace the shapes from the white dot to the end.
  play: async (page, { mobile }) => {
    const cdp = mobile && await page.context().newCDPSession(page);
    const touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p.x, y: p.y }] : [] });
    const end = Date.now() + 14000;
    let down = false;
    while (Date.now() < end) {
      const { phase, path, reached } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const p = path[Math.min(path.length - 1, reached + 2)];
      if (mobile) await touch(down ? 'touchMove' : 'touchStart', p);
      else {
        await page.mouse.move(p.x, p.y);
        if (!down) await page.mouse.down();
      }
      down = true;
      await page.waitForTimeout(15);
    }
    if (down) await (mobile ? touch('touchEnd') : page.mouse.up());
  },
  // Losing needs no input: three shapes run out of time.
});

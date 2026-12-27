import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-06-12',
  // Skilled play: trace the shapes from the white dot to the end.
  play: async (page, { mobile }) => {
    const cdp = mobile && await page.context().newCDPSession(page);
    const touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p.x, y: p.y }] : [] });
    const end = Date.now() + 14000;
    let down = false, last = 0, movedAt = Date.now();
    while (Date.now() < end) {
      const { phase, path, reached } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      // A press that lands before the game is listening is lost; if the trace
      // stops advancing, lift and press again.
      if (reached !== last) { last = reached; movedAt = Date.now(); }
      else if (down && Date.now() - movedAt > 1000) {
        await (mobile ? touch('touchEnd') : page.mouse.up());
        down = false;
        movedAt = Date.now();
      }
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

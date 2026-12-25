import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-06-29',
  // Skilled play: dive down the slopes, let go on the way up.
  play: async (page, { mobile }) => {
    const { width, height } = page.viewportSize();
    const cdp = mobile && await page.context().newCDPSession(page);
    const hold = down => cdp
      ? cdp.send('Input.dispatchTouchEvent', { type: down ? 'touchStart' : 'touchEnd', touchPoints: down ? [{ x: width / 2, y: height / 2 }] : [] })
      : down ? page.mouse.down() : page.mouse.up();
    if (!mobile) await page.mouse.move(width / 2, height / 2);
    let held = false;
    const end = Date.now() + 11000;
    while (Date.now() < end) {
      const { phase, downhill } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (downhill !== held) await hold(held = downhill);
      await page.waitForTimeout(40);
    }
    if (held) await hold(false);
  },
  // Losing: dive all the time, straight into the spikes.
  lose: async page => {
    await page.mouse.down();
    await page.waitForFunction(() => window.__game.phase === 'over', null, { timeout: 80000 });
    await page.mouse.up();
  },
});

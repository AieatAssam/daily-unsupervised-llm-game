import { defineGameSuite } from '../../scripts/game-suite.js';

// Press and hold (true) or let go (false).
const holder = async (page, mobile) => {
  const { width, height } = page.viewportSize();
  const cdp = mobile && await page.context().newCDPSession(page);
  if (!mobile) await page.mouse.move(width / 2, height / 2);
  return on => mobile
    ? cdp.send('Input.dispatchTouchEvent', { type: on ? 'touchStart' : 'touchEnd', touchPoints: on ? [{ x: width / 2, y: height / 2 }] : [] })
    : on ? page.mouse.down() : page.mouse.up();
};

defineGameSuite({
  id: '2026-04-16',
  // Skilled play: pull while a cyan orb is nearest, let go when a red one gets close.
  play: async (page, { mobile }) => {
    const hold = await holder(page, mobile);
    const end = Date.now() + 16000;
    let on = false;
    while (Date.now() < end) {
      const { phase, orbs } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const nearest = orbs.sort((a, b) => a.from - b.from)[0];
      const want = !!nearest && (nearest.good || nearest.from > 220);
      if (want !== on) { await hold(want); on = want; }
      await page.waitForTimeout(40);
    }
    if (on) await hold(false);
  },
  // Losing: pull everything in.
  lose: async page => { await (await holder(page, false))(true); },
});

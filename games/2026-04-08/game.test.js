import { defineGameSuite } from '../../scripts/game-suite.js';

// Steer with the mouse, or with a finger that stays on the screen.
const pointer = async (page, mobile) => {
  if (!mobile) return (x, y) => page.mouse.move(x, y);
  const cdp = await page.context().newCDPSession(page);
  let down = false;
  return async (x, y) => {
    await cdp.send('Input.dispatchTouchEvent', { type: down ? 'touchMove' : 'touchStart', touchPoints: [{ x, y }] });
    down = true;
  };
};

defineGameSuite({
  id: '2026-04-08',
  // Skilled play: lead the swarm to the nearest gem that has no void beside it.
  play: async (page, { mobile }) => {
    const steer = await pointer(page, mobile);
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const { phase, gems, voids, swarm } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const far = g => Math.hypot(g.x - swarm.x, g.y - swarm.y);
      const safe = gems.filter(g => voids.every(v => Math.hypot(g.x - v.x, g.y - v.y) > v.r + 50)).sort((a, b) => far(a) - far(b));
      if (safe.length) await steer(safe[0].x, safe[0].y);
      await page.waitForTimeout(80);
    }
  },
  // Losing: lead the swarm into a void.
  lose: async page => {
    const end = Date.now() + 60000;
    while (Date.now() < end) {
      const { phase, voids } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      await page.mouse.move(voids[0].x, voids[0].y);
      await page.waitForTimeout(80);
    }
  },
});

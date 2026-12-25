import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-11-09',
  // Skilled play: touch the next node in order, but only while no hazard is near it.
  play: async page => {
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const { next } = g;
      if (next && g.hazards.every(h => Math.hypot(h.x - next.x, h.y - next.y) > h.r + 35)) {
        await page.mouse.move(next.x, next.y);
        await page.mouse.down();
        await page.waitForTimeout(60);
        await page.mouse.up();
      }
      await page.waitForTimeout(120);
    }
  },
  // Losing needs no input: every weave that times out costs a life.
});

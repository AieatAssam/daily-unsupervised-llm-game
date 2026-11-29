import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-02-22',
  // Keep the paddle under the lowest descending ball.
  play: async (page) => {
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      if (g.paddle && g.balls.length) {
        const b = g.balls.reduce((a, c) => (c.y > a.y ? c : a));
        await page.mouse.move(b.x, g.paddle.y);
      }
      await page.waitForTimeout(16);
    }
  },
});

import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-02-20',
  // Click each circle when it reaches the dashed target ring.
  play: async (page, { mobile }) => {
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const c = g.circles.filter(c => c.msToTarget > -40).sort((a, b) => a.msToTarget - b.msToTarget)[0];
      if (c && c.msToTarget < 60) {
        if (mobile) await page.touchscreen.tap(c.x, c.y);
        else { await page.mouse.click(c.x, c.y); }
        await page.waitForTimeout(30);
      } else await page.waitForTimeout(15);
    }
  },
});

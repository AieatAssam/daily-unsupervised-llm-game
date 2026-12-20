import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-03-03',
  // Skilled play: aim at the enemy closest to the core and fire.
  play: async (page, { mobile }) => {
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const e = [...g.enemies].sort((a, b) =>
        Math.hypot(a.x - g.core.x, a.y - g.core.y) - Math.hypot(b.x - g.core.x, b.y - g.core.y))[0];
      if (!e) { await page.waitForTimeout(50); continue; }
      if (mobile) await page.touchscreen.tap(e.x, e.y);
      else { await page.mouse.move(e.x, e.y); await page.mouse.click(e.x, e.y); }
      await page.waitForTimeout(90);
    }
  },
  // Losing needs no input: enemies reach the core.
});

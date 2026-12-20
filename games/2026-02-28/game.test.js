import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-02-28',
  // Skilled play: tap each lane at the moment its note reaches the hit line.
  play: async (page, { mobile }) => {
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const n = g.notes.filter(o => o.inMs > -40).sort((a, b) => a.inMs - b.inMs)[0];
      if (!n) { await page.waitForTimeout(20); continue; }
      if (n.inMs > 60) { await page.waitForTimeout(Math.max(5, Math.min(n.inMs - 40, 100))); continue; }
      const x = g.laneX[n.lane], y = g.hitY;
      if (mobile) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y);
    }
  },
  // Losing needs no input: unhit notes cost lives.
});

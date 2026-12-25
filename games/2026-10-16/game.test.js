import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-10-16',
  // Skilled play: lead the nearest cyan orb and fire one bolt at a time.
  play: async page => {
    const end = Date.now() + 11000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      if (!g.bolts && g.targets.length) {
        const distance = o => Math.hypot(o.x - g.launcher.x, o.y - g.launcher.y);
        const orb = g.targets.sort((a, b) => distance(a) - distance(b))[0];
        const lead = distance(orb) / 420 + 0.05;
        const x = orb.x + orb.vx * lead;
        const y = orb.y + orb.vy * lead;
        // Press near the launcher: the aim depends only on where the pointer is released.
        await page.mouse.move(g.launcher.x, g.launcher.y - 15);
        await page.mouse.down();
        await page.mouse.move(x, y);
        await page.mouse.up();
      }
      await page.waitForTimeout(80);
    }
  },
  // Losing needs no input: a shield cracks after 12 seconds without a hit.
});

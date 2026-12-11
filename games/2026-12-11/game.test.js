import { defineGameSuite } from '../../scripts/game-suite.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

defineGameSuite({
  id: '2026-12-11',
  // Skilled play: aim a seed at the nearest bloom that no thorn guards, then
  // let the pull carry the spore into it. Never drop a second seed on a bloom
  // that already has one.
  play: async (page) => {
    const t0 = Date.now();
    while (Date.now() - t0 < 14000) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const { spore, blooms, thorns, seeds, view, charges } = g;
      if (!blooms.length) { await page.waitForTimeout(40); continue; }

      const ranked = blooms.map(b => ({
        b,
        d: dist(b, spore),
        safe: Math.min(999, ...thorns.map(t => dist(t, b))),
      }));
      ranked.sort((a, b) => (b.safe > 60) - (a.safe > 60) || a.d - b.d);
      const target = ranked[0];

      const seeded = seeds.some(s => dist(s, target.b) < 30);
      if (charges > 0 && !seeded && target.d > 40) {
        const px = view.left + target.b.x * view.scale;
        const py = view.top + target.b.y * view.scale;
        await page.mouse.move(px, py);
        await page.mouse.down();
        await page.mouse.up();
      }
      await page.waitForTimeout(60);
    }
  },
  // Losing needs no input: the wind pushes an idle spore off the right edge.
});

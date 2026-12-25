import { defineGameSuite } from '../../scripts/game-suite.js';

const press = (page, mobile, p) => mobile ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y);

defineGameSuite({
  id: '2026-07-24',
  // Skilled play: close the triangle that holds the most enemies and no bomb.
  play: async (page, { mobile }) => {
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const best = await page.evaluate(() => {
        const { phase, pegs, enemies } = window.__game;
        if (phase !== 'playing') return null;
        const side = (a, b, p) => (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
        const holds = (t, p) => {
          const s = [side(t[0], t[1], p), side(t[1], t[2], p), side(t[2], t[0], p)];
          return s.every(v => v > 0) || s.every(v => v < 0);
        };
        let top = { value: 0, tri: null };
        for (let a = 0; a < pegs.length; a++) for (let b = a + 1; b < pegs.length; b++) for (let c = b + 1; c < pegs.length; c++) {
          const tri = [pegs[a], pegs[b], pegs[c]];
          const value = enemies.reduce((sum, e) => sum + (holds(tri, e) ? (e.bomb ? -10 : 1) : 0), 0);
          if (value > top.value) top = { value, tri };
        }
        return top;
      });
      if (!best) break;
      if (best.tri) for (const p of [...best.tri, best.tri[0]]) await press(page, mobile, p);
      await page.waitForTimeout(200);
    }
  },
  // Losing: keep closing a loop round the whole field, bombs and all.
  lose: async page => {
    const end = Date.now() + 85000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      if (g.enemies.some(e => e.bomb)) for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 0]) await press(page, false, g.pegs[i]);
      await page.waitForTimeout(300);
    }
  },
});

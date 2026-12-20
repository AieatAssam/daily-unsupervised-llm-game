import { defineGameSuite } from '../../scripts/game-suite.js';

// Simulate the chain from each bubble (reach ~3.5r + 0.6r of the neighbour); pick the biggest/smallest.
const pick = (bubbles, best) => {
  const reach = (a, o) => Math.hypot(a.x - o.x, a.y - o.y) < a.r * 3.5 * 0.85 + o.r * 0.6;
  let pickB = null, pickN = best ? -1 : 1e9;
  for (const b of bubbles) {
    const seen = new Set([b]), q = [b];
    while (q.length) { const a = q.pop(); for (const o of bubbles) if (!seen.has(o) && reach(a, o)) { seen.add(o); q.push(o); } }
    if (best ? seen.size > pickN : seen.size < pickN) { pickN = seen.size; pickB = b; }
  }
  return pickB;
};

const click = (page, mobile, b) => (mobile ? page.touchscreen.tap(b.x, b.y) : page.mouse.click(b.x, b.y));

defineGameSuite({
  id: '2026-02-27',
  // Skilled play: detonate the densest cluster; tap through result screens.
  play: async (page, { mobile }) => {
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      if (g.canClick && g.bubbles.length) await click(page, mobile, pick(g.bubbles, true));
      else if (!g.canClick) await page.mouse.click(5, 5); // advance past a passed-level result screen
      await page.waitForTimeout(500);
    }
  },
  // Losing: set off the most isolated bubble each level until a chain falls short.
  lose: async page => {
    for (let i = 0; i < 60; i++) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase === 'over') return;
      if (g.canClick && g.bubbles.length) await page.mouse.click(...Object.values(pick(g.bubbles, false)));
      else await page.mouse.click(5, 5);
      await page.waitForTimeout(600);
    }
  },
});

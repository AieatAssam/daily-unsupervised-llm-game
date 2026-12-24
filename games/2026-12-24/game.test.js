import { defineGameSuite } from '../../scripts/game-suite.js';

// Bot: keep the five columns level. For each crate it picks the column where
// landing is flush with a neighbour and the stack stays low, slides there one
// column per swipe, then taps to drop. It never lets a column reach the top.
const pickColumn = s => {
  const h = s.heights;
  let best = s.cur;
  let bestScore = -Infinity;
  for (let c = 0; c < h.length; c++) {
    if (h[c] >= s.board.rows - 1) continue;
    const flush = h[c] > 0 && ((c > 0 && h[c - 1] === h[c]) || (c < h.length - 1 && h[c + 1] === h[c]));
    const score = (flush ? 3 : 0) - h[c] - Math.abs(c - s.cur) * 0.3;
    if (score > bestScore) { bestScore = score; best = c; }
  }
  return best;
};

defineGameSuite({
  id: '2026-12-24',
  play: async (page, { mobile }) => {
    const stage = page.locator('[data-testid="stage"]');
    const state = () => page.evaluate(() => window.__game);
    const deadline = Date.now() + 14000;
    while (Date.now() < deadline) {
      const s = await state();
      if (!s || s.phase !== 'playing') break;
      const target = pickColumn(s);
      const box = await stage.boundingBox();
      const cx = box.x + box.width / 2;
      const cy = box.y + box.height * 0.55;
      if (s.cur !== target) {
        const dir = target > s.cur ? 1 : -1;
        await page.mouse.move(cx, cy);
        await page.mouse.down();
        await page.mouse.move(cx + dir * 70, cy, { steps: 5 });
        await page.mouse.up();
        await page.waitForTimeout(120);
      } else {
        const before = s.drops;
        if (mobile) await stage.tap({ position: { x: box.width / 2, y: box.height * 0.55 } });
        else await page.mouse.click(cx, cy);
        await page.waitForFunction(n => window.__game.drops > n || window.__game.phase !== 'playing', before, { timeout: 1500 }).catch(() => {});
        await page.waitForTimeout(60);
      }
    }
  },
  // Losing needs no input: the chute drops crates into one column until it breaches.
});

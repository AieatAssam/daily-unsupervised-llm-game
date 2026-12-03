import { defineGameSuite } from '../../scripts/game-suite.js';

const COLS = 8;

// Replays the planned drops the way the game does, then picks the lowest flat
// spot for the next cargo block (falls back to the lowest spot if none is flat).
function pickSpot(heights, pending, w) {
  const h = heights.slice();
  for (const p of pending) {
    const y = h[p.c];
    let flat = true;
    for (let i = p.c; i < p.c + p.w; i++) if (h[i] !== y) { flat = false; break; }
    if (flat) for (let i = p.c; i < p.c + p.w; i++) h[i]++;
  }
  let best = 0;
  let bestScore = Infinity;
  for (let c = 0; c <= COLS - w; c++) {
    let flat = true;
    for (let i = c; i < c + w; i++) if (h[i] !== h[c]) { flat = false; break; }
    const score = (flat ? 0 : 1000) + Math.max(...h.slice(c, c + w)) * 10 + c * 0.01;
    if (score < bestScore) { bestScore = score; best = c; }
  }
  return best;
}

defineGameSuite({
  id: '2026-12-03',
  // Skilled play: plan flat drops onto the lowest ground, then sail to lock them in.
  play: async (page, { mobile }) => {
    const press = loc => (mobile ? loc.tap() : loc.click());
    const deadline = Date.now() + 13000;
    while (Date.now() < deadline) {
      const s = await page.evaluate(() => window.__game);
      if (s.phase !== 'playing') break;
      if (s.sailing) { await page.waitForTimeout(150); continue; }
      if (s.queue.length && s.pending.length < 3) {
        const c = pickSpot(s.heights, s.pending, s.queue[0]);
        await press(page.getByTestId(`col-${c}`));
      } else {
        await press(page.getByTestId('sail-btn'));
        await page.waitForTimeout(1300);
      }
    }
  },
  // Losing needs no input: an idle player's empty sails cost lives until the tower gives out.
});

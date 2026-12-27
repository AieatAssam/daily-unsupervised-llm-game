import { defineGameSuite } from '../../scripts/game-suite.js';

const SIZE = 7;

// The adjacent swap that clears the most gems right away.
function bestSwap(cells) {
  const lined = g => {
    const hit = new Set();
    for (let i = 0; i < SIZE * SIZE; i++) {
      const r = Math.floor(i / SIZE), c = i % SIZE;
      if (c <= SIZE - 3 && g[i] === g[i + 1] && g[i] === g[i + 2]) [i, i + 1, i + 2].forEach(k => hit.add(k));
      if (r <= SIZE - 3 && g[i] === g[i + SIZE] && g[i] === g[i + 2 * SIZE]) [i, i + SIZE, i + 2 * SIZE].forEach(k => hit.add(k));
    }
    return hit.size;
  };
  let best = null;
  for (let i = 0; i < cells.length; i++) {
    for (const j of [i % SIZE < SIZE - 1 ? i + 1 : -1, i + SIZE < cells.length ? i + SIZE : -1]) {
      if (j < 0) continue;
      const g = [...cells];
      [g[i], g[j]] = [g[j], g[i]];
      const n = lined(g);
      if (n && (!best || n > best.n)) best = { i, j, n };
    }
  }
  return best;
}

defineGameSuite({
  id: '2026-03-14',
  play: async (page, { mobile }) => {
    const gems = page.locator('[data-testid="gem"]');
    const tap = i => (mobile ? gems.nth(i).tap({ force: true }) : gems.nth(i).click({ force: true }));
    const end = Date.now() + 10000;
    while (Date.now() < end) {
      // let cascades finish before reading the board
      await page.waitForFunction(() => !window.__game.busy);
      if (await page.evaluate(() => window.__game.phase !== 'playing')) break;
      const move = bestSwap(await gems.evaluateAll(els => els.map(e => e.dataset.color)));
      if (!move) break;
      await tap(move.i);
      await tap(move.j);
      await page.waitForTimeout(100);
    }
  },
  // Losing needs no input: the 90-second clock runs out.
});

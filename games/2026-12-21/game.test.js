import { defineGameSuite } from '../../scripts/game-suite.js';

// Shelf Guard bot: drop wards on the free shelf that covers the most track,
// weighting late track (near the vault) higher, as the game's score zones do.
const zoneMult = (i, n) => {
  const f = i / (n - 1);
  return f < 0.4 ? 1 : f < 0.75 ? 2 : 3;
};

// Track indices within ward range of a shelf.
const coverage = (path, r, c) =>
  path.flatMap(([pr, pc], i) => (Math.hypot(pr - r, pc - c) <= 1.6 ? [i] : []));

function bestShelf(path, free, wards) {
  const taken = new Set(wards.map(([r, c]) => `${r},${c}`));
  const covered = new Set(wards.flatMap(([r, c]) => coverage(path, r, c)));
  let best = null;
  let bestValue = -Infinity;
  for (const [r, c] of free) {
    if (taken.has(`${r},${c}`)) continue;
    const cov = coverage(path, r, c);
    if (!cov.length) continue;
    // Opening: seed the entrance first so the first worms die early.
    // Then: score by zone-weighted track not already covered.
    const value = wards.length < 4
      ? -Math.min(...cov) * 100 + cov.filter(i => !covered.has(i)).length
      : cov.reduce((sum, i) => sum + zoneMult(i, path.length) * (covered.has(i) ? 0.5 : 1), 0);
    if (value > bestValue) {
      bestValue = value;
      best = { r, c };
    }
  }
  return best;
}

defineGameSuite({
  id: '2026-12-21',
  // Play well for ~15s: drop a ward whenever ink allows, on the best free shelf.
  play: async (page, { mobile }) => {
    const { path, free } = await page.evaluate(() => ({ path: window.__game.path, free: window.__game.free }));
    const end = Date.now() + 15000;
    while (Date.now() < end) {
      const s = await page.evaluate(() => ({
        phase: window.__game.phase,
        ink: window.__game.ink,
        wards: window.__game.wards,
        cursor: window.__game.cursor,
      }));
      if (s.phase !== 'playing') break;
      if (s.ink <= 0) {
        await page.waitForTimeout(300);
        continue;
      }
      const target = bestShelf(path, free, s.wards);
      if (!target) break;
      if (mobile) {
        await page.locator(`[data-testid="cell-${target.r}-${target.c}"]`).tap();
      } else {
        const [cr, cc] = s.cursor;
        const dr = target.r - cr;
        const dc = target.c - cc;
        for (let i = 0; i < Math.abs(dr); i++) await page.keyboard.press(dr > 0 ? 'ArrowDown' : 'ArrowUp');
        for (let i = 0; i < Math.abs(dc); i++) await page.keyboard.press(dc > 0 ? 'ArrowRight' : 'ArrowLeft');
        await page.keyboard.press('Space');
      }
      await page.waitForTimeout(150);
    }
  },
  // Losing needs no input: worms that are not zapped reach the vault and breach.
});

import { defineGameSuite } from '../../scripts/game-suite.js';

// Tile colours as shown: 0 = cyan, 1 = magenta.
const readGrid = page => page.evaluate(() =>
  [...document.querySelectorAll('.game-grid > div')].map(t => (getComputedStyle(t).borderTopColor === 'rgb(255, 0, 255)' ? 1 : 0)));

// Which tiles to tap so that every tile ends up the colour `goal` (Gaussian elimination mod 2).
function solve(grid, goal) {
  const n = grid.length, size = Math.sqrt(n);
  const touches = (a, b) =>
    Math.abs((a % size) - (b % size)) + Math.abs(Math.floor(a / size) - Math.floor(b / size)) <= 1;
  const rows = grid.map((v, i) => [...Array.from({ length: n }, (_, j) => +touches(i, j)), v ^ goal]);
  const pivots = [];
  for (let col = 0, r = 0; col < n && r < n; col++) {
    const p = rows.findIndex((row, i) => i >= r && row[col]);
    if (p < 0) continue;
    [rows[r], rows[p]] = [rows[p], rows[r]];
    rows.forEach((row, i) => { if (i !== r && row[col]) rows[r].forEach((v, k) => { row[k] ^= v; }); });
    pivots.push(col);
    r++;
  }
  if (rows.slice(pivots.length).some(row => row[n])) return null;
  return pivots.filter((_, i) => rows[i][n]);
}

defineGameSuite({
  id: '2026-03-13',
  play: async (page, { mobile }) => {
    const end = Date.now() + 10000;
    while (Date.now() < end) {
      if (await page.evaluate(() => window.__game.phase !== 'playing')) break;
      const grid = await readGrid(page);
      const taps = [solve(grid, 0), solve(grid, 1)].filter(Boolean).sort((a, b) => a.length - b.length)[0];
      for (const i of taps ?? []) {
        const tile = page.locator('.game-grid > div').nth(i);
        await (mobile ? tile.tap() : tile.click());
        await page.waitForTimeout(60);
      }
      // the next puzzle appears after the "solved" flourish
      await page.waitForTimeout(2000);
    }
  },
  // Losing needs no input: the level clock runs out.
});

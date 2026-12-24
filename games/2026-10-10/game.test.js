import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-10-10',
  // Skilled play: take a move that flips discs, preferring corners.
  play: async (page, { mobile }) => {
    const end = Date.now() + 11000;
    while (Date.now() < end) {
      const cells = page.locator('.cell-valid:enabled');
      const spots = await cells.evaluateAll(all => all.map(c => [Number(c.dataset.row), Number(c.dataset.col)]));
      if (spots.length) {
        const [row, col] = spots.find(s => s.every(n => n % 5 === 0)) || spots[0];
        const cell = page.locator(`[data-row="${row}"][data-col="${col}"]`);
        await (mobile ? cell.tap({ timeout: 2000 }) : cell.click({ timeout: 2000 })).catch(() => {});
      }
      if (await page.evaluate(() => window.__game.phase) !== 'playing') break;
      await page.waitForTimeout(150);
    }
  },
  // Losing needs no input: every turn that times out costs a life.
});

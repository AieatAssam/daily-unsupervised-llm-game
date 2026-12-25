import { defineGameSuite } from '../../scripts/game-suite.js';

const cellsOf = (g, value) => g.solution.flatMap((row, r) => row.flatMap((v, c) => v === value ? [`cell-${r}-${c}`] : []));

defineGameSuite({
  id: '2026-07-20',
  // Skilled play: solve the first puzzle.
  play: async (page, { mobile }) => {
    const g = await page.evaluate(() => window.__game);
    for (const id of cellsOf(g, 1)) {
      const cell = page.getByTestId(id);
      await (mobile ? cell.tap() : cell.click());
    }
    await page.waitForFunction(() => window.__game.score > 0, null, { timeout: 5000 });
    await page.waitForFunction(n => window.__game.puzzle > n, g.puzzle, { timeout: 5000 });
  },
  // Losing: fill the same wrong cell again and again; each time costs five seconds.
  lose: async page => {
    const end = Date.now() + 80000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      await page.getByTestId(cellsOf(g, 0)[0]).click({ timeout: 2000 }).catch(() => {});
      await page.waitForTimeout(30);
    }
  },
});

import { defineGameSuite } from '../../scripts/game-suite.js';

// The fewest prisms that add up to the target, as positions in the grid.
const pick = (grid, target) => {
  let ways = [{ sum: 0, cells: [] }];
  for (let size = 0; size < 8; size++) {
    const next = new Map();
    for (const { sum, cells } of ways) {
      for (let i = (cells.at(-1) ?? -1) + 1; i < grid.length; i++) {
        const total = sum + grid[i];
        if (total === target) return [...cells, i];
        if (total < target) next.set(`${total},${i}`, { sum: total, cells: [...cells, i] });
      }
    }
    ways = [...next.values()];
  }
  return [];
};

defineGameSuite({
  id: '2026-05-17',
  // Skilled play: add up to the target, five times.
  play: async (page, { mobile }) => {
    for (let round = 0; round < 5; round++) {
      await page.waitForFunction(() => !window.__game.busy, null, { timeout: 5000 });
      const { phase, grid, target } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      for (const i of pick(grid, target)) {
        const cell = page.getByTestId('prism').nth(i);
        await (mobile ? cell.tap() : cell.click());
      }
      await page.waitForTimeout(700);
    }
  },
  // Losing needs no input: the clock runs out.
});

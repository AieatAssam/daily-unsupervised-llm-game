import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-07-16',
  // Skilled play: push the way that makes the most pairs collide.
  play: async (page, { mobile }) => {
    const end = Date.now() + 13000;
    for (let turn = 0; Date.now() < end; turn++) {
      const best = await page.evaluate(() => {
        const { phase, grid } = window.__game;
        if (phase !== 'playing') return null;
        const pairs = lines => lines.reduce((sum, line) => {
          const v = line.filter(Boolean);
          for (let i = 0; i < v.length - 1; i++) if (v[i] === v[i + 1]) { sum++; i++; }
          return sum;
        }, 0);
        const across = pairs(grid), down = pairs(grid[0].map((_, c) => grid.map(row => row[c])));
        return across + down === 0 ? 'none' : across >= down ? 'left' : 'up';
      });
      if (!best) break;
      const way = best === 'none' ? ['left', 'up', 'right', 'down'][turn % 4] : best;
      if (mobile) await page.locator(`#btn-${way}`).tap();
      else await page.keyboard.press(`Arrow${way[0].toUpperCase()}${way.slice(1)}`);
      await page.waitForTimeout(300);
    }
  },
  // Losing needs no input: the grid fills up.
});

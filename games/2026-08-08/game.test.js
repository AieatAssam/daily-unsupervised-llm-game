import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-08-08',
  // Skilled play: pop a pair of matching neighbours.
  play: async (page, { mobile }) => {
    for (let i = 0; i < 6; i++) {
      const spot = await page.evaluate(() => {
        const { phase, grid } = window.__game;
        if (phase !== 'playing') return null;
        for (let r = 7; r >= 0; r--) for (let c = 0; c < 7; c++) if (grid[r][c] === grid[r][c + 1]) return `tile-${r}-${c}`;
        for (let r = 7; r > 0; r--) for (let c = 0; c < 8; c++) if (grid[r][c] === grid[r - 1][c]) return `tile-${r}-${c}`;
        return null;
      });
      if (!spot) break;
      await (mobile ? page.getByTestId(spot).tap() : page.getByTestId(spot).click());
      await page.waitForTimeout(350);
    }
  },
  // Losing needs no input: the 60 second clock runs out.
});

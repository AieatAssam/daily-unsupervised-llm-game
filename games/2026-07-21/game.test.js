import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-07-21',
  // Skilled play: a corner holds two electrons, so keep feeding the four corners.
  play: async (page, { mobile }) => {
    const end = Date.now() + 10000;
    for (let i = 0; Date.now() < end; i++) {
      if (await page.evaluate(() => window.__game.phase) !== 'playing') break;
      const cell = page.getByTestId(['cell-0-0', 'cell-0-7', 'cell-5-0', 'cell-5-7'][(i >> 1) % 4]);
      await (mobile ? cell.tap() : cell.click());
      await page.waitForTimeout(150);
    }
  },
  // Losing needs no input: the round ends when its 90 seconds are up.
});

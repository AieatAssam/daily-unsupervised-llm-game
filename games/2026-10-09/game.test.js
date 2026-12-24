import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-10-09',
  // Skilled play: tap the next letter of the word.
  play: async (page, { mobile }) => {
    const end = Date.now() + 9000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const tile = page.locator('[data-testid="letter-tile"]').nth(g.next);
      await (mobile ? tile.tap() : tile.click());
      await page.waitForTimeout(200);
    }
  },
  // Losing needs no input: every word that times out costs a life.
});

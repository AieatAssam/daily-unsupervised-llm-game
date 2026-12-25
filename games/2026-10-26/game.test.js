import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-10-26',
  // Skilled play: pour the next ingredient on the recipe card.
  play: async (page, { mobile }) => {
    const end = Date.now() + 10000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const button = page.locator(`[data-testid="ingredient-${g.next}"]`);
      await (mobile ? button.tap() : button.click());
      await page.waitForTimeout(150);
    }
  },
  // Losing needs no input: patrons run out of patience.
});

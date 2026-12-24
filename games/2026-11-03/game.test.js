import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-11-03',
  // Skilled play: answer each strike with its direction and hold still on feints.
  play: async (page, { mobile }) => {
    const end = Date.now() + 11000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      if (g.strike && g.strike !== 'feint') {
        const button = page.locator(`[data-testid="${g.strike}-btn"]`);
        await (mobile ? button.tap() : button.click());
      }
      await page.waitForTimeout(100);
    }
  },
  // Losing needs no input: every unanswered strike costs a life.
});

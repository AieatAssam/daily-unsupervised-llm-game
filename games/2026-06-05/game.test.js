import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-06-05',
  // Skilled play: press the button of the ink colour, not the written word.
  play: async (page, { mobile }) => {
    for (let i = 0; i < 25; i++) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const button = page.locator(`[data-testid="color-${g.target}"]`);
      await (mobile ? button.tap() : button.click());
      await page.waitForTimeout(250);
    }
  },
  // Losing needs no input: every unanswered word costs a life.
});

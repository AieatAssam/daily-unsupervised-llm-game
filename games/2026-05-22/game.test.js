import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-05-22',
  // Skilled play: bank a few quick hands. The button is only live once the dice have landed.
  play: async (page, { mobile }) => {
    const score = page.getByTestId('score');
    for (let i = 0; i < 6; i++) {
      await (mobile ? score.tap() : score.click());
      await page.waitForTimeout(700);
    }
    await page.waitForTimeout(3000);
  },
  // Losing needs no input: the clock runs out.
});

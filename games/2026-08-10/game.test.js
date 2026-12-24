import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-08-10',
  // Skilled play: type the answer to the lowest equation.
  play: async (page, { mobile }) => {
    const end = Date.now() + 9000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const low = g.answers.sort((a, b) => b.y - a.y)[0];
      if (low) {
        for (const digit of String(low.answer)) {
          if (mobile) await page.getByTestId(`digit-${digit}-btn`).tap();
          else await page.keyboard.press(digit);
        }
        if (mobile) await page.getByTestId('enter-btn').tap();
        else await page.keyboard.press('Enter');
      }
      await page.waitForTimeout(100);
    }
  },
  // Losing needs no input: three equations cross the danger line.
});

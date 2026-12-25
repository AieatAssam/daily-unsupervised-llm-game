import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-03-31',
  // Skilled play: tap the first round's numbers in order.
  play: async (page, { mobile }) => {
    const end = Date.now() + 9000;
    for (let taps = 0; taps < 10 && Date.now() < end;) {
      const { phase, next } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (next) {
        await (mobile ? page.touchscreen.tap(next.x, next.y) : page.mouse.click(next.x, next.y));
        taps++;
      }
      await page.waitForTimeout(100);
    }
  },
  // Losing needs no input: the clock runs out.
});

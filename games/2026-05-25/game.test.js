import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-05-25',
  // Skilled play: grab each card as it slides in, a little ahead of where it is.
  play: async (page, { mobile }) => {
    const end = Date.now() + 16000;
    while (Date.now() < end) {
      const { phase, score, cards, speed, full } = await page.evaluate(() => window.__game);
      if (phase !== 'playing' || score > 0) break;
      if (cards.length && !full) {
        const x = cards[0].x - speed * 0.04, { y } = cards[0];
        await (mobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
      }
      await page.waitForTimeout(80);
    }
  },
  // Losing needs no input: the clock runs out.
});

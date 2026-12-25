import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-04-05',
  // Skilled play: take the shape that the next gate needs.
  play: async (page, { mobile }) => {
    const { width, height } = page.viewportSize();
    const end = Date.now() + 9000;
    while (Date.now() < end) {
      const { phase, tall, next } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (next && next.needsTall !== tall) await (mobile ? page.touchscreen.tap(width / 2, height * 0.7) : page.keyboard.press('Space'));
      await page.waitForTimeout(50);
    }
  },
  // Losing needs no input: one shape does not fit every gate.
});

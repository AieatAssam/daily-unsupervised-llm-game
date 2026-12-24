import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-05-11',
  // Skilled play: after each gem, turn the ring so that the nearest one comes to the ball.
  play: async (page, { mobile }) => {
    const { width, height } = page.viewportSize();
    const end = Date.now() + 14000;
    let left = -1;
    while (Date.now() < end) {
      const { phase, gems, turning } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (gems.length && gems.length !== left) {
        left = gems.length;
        const nearest = [...gems].sort((a, b) => Math.abs(a) - Math.abs(b))[0];
        if (nearest * turning > 0) await (mobile ? page.touchscreen.tap(width / 2, height / 2) : page.mouse.click(width / 2, height / 2));
      }
      await page.waitForTimeout(120);
    }
  },
  // Losing needs no input: the red zones of the later levels come round to the ball.
});

import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-04-01',
  // Skilled play: keep spinning up the slowest top.
  play: async (page, { mobile }) => {
    const { width, height } = page.viewportSize();
    const end = Date.now() + 8000;
    while (Date.now() < end) {
      const { phase, tops } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const slowest = tops.sort((a, b) => a.spin - b.spin)[0];
      await (mobile ? page.touchscreen.tap(slowest.x * width, slowest.y * height) : page.mouse.click(slowest.x * width, slowest.y * height));
      await page.waitForTimeout(500);
    }
  },
  // Losing needs no input: the tops run down.
});

import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

defineGameSuite({
  id: '2026-04-17',
  // Skilled play: keep the arc moving to a post within reach.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const { phase, reach } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (reach.length) {
        const x = box.x + reach[0].x * box.width, y = box.y + reach[0].y * box.height;
        await (mobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
      }
      await page.waitForTimeout(400);
    }
  },
  // Losing needs no input: the arc dies out three times.
});

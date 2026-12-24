import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

defineGameSuite({
  id: '2026-04-13',
  // Skilled play: drop a small lasso just ahead of one of the herd.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const end = Date.now() + 9000;
    while (Date.now() < end) {
      const { phase, herd } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (herd.length) {
        const slowest = herd.sort((a, b) => Math.hypot(a.vx, a.vy) - Math.hypot(b.vx, b.vy))[0];
        const x = box.x + (slowest.x + slowest.vx * 3) * box.width, y = box.y + (slowest.y + slowest.vy * 3) * box.height;
        await (mobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
      }
      await page.waitForTimeout(400);
    }
  },
  // Losing needs no input: the clock runs out.
});

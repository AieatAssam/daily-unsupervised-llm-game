import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

defineGameSuite({
  id: '2026-05-07',
  // Skilled play: once charged, zap the height with the most enemies.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const end = Date.now() + 13000;
    while (Date.now() < end) {
      const { phase, ready, enemies } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (ready && enemies.length) {
        const near = y => enemies.filter(e => Math.abs(e - y) < 0.04).length;
        const best = [...enemies].sort((a, b) => near(b) - near(a) || b - a)[0];
        const x = box.x + box.width / 2, y = box.y + best * box.height;
        await (mobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
      }
      await page.waitForTimeout(100);
    }
  },
  // Losing needs no input: three enemies get through.
});

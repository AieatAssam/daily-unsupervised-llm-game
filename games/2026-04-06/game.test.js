import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

defineGameSuite({
  id: '2026-04-06',
  // Skilled play: turn the pipes until the first board is connected.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const end = Date.now() + 15000;
    while (Date.now() < end) {
      const { phase, level, turns } = await page.evaluate(() => window.__game);
      if (phase !== 'playing' || level > 1 || !turns.length) break;
      const x = box.x + turns[0].x * box.width, y = box.y + turns[0].y * box.height;
      await (mobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
      await page.waitForTimeout(60);
    }
  },
  // Losing needs no input: the clock takes the three lives.
});

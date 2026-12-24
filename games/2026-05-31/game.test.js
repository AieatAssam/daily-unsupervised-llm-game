import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

defineGameSuite({
  id: '2026-05-31',
  // Skilled play: a laser at the first bend, where it covers the way in twice.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const x = box.x + 2.5 / 13 * box.width, y = box.y + 2.5 / 8 * box.height;
    await (mobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
    await page.waitForFunction(() => window.__game.score > 0, null, { timeout: 19000 });
  },
  // Losing needs no input: one laser cannot hold the third wave.
});

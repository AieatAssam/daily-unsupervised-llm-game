import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

defineGameSuite({
  id: '2026-04-29',
  // Skilled play: throw at a target, gold ones first.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const end = Date.now() + 11000;
    while (Date.now() < end) {
      const { phase, flying, targets } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const target = targets.find(t => t.gold) || targets[0];
      if (!flying && target) {
        const x = box.x + target.x * box.width, y = box.y + target.y * box.height;
        await (mobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
      }
      await page.waitForTimeout(120);
    }
  },
  // Losing needs no input: the clock runs out.
});

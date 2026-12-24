import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

defineGameSuite({
  id: '2026-07-05',
  // Skilled play: seal the longest crack first.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const { phase, cracks } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const crack = cracks.sort((a, b) => b.progress - a.progress)[0];
      if (crack && crack.progress > 0.1) await (mobile ? page.touchscreen.tap(box.x + crack.x, box.y + crack.y) : page.mouse.click(box.x + crack.x, box.y + crack.y));
      await page.waitForTimeout(150);
    }
  },
  // Losing needs no input: five cracks get through.
});

import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

defineGameSuite({
  id: '2026-06-14',
  // Skilled play: forge a tile when the marker is over a gap.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    const end = Date.now() + 18000;
    while (Date.now() < end) {
      const { phase, gapAhead } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (gapAhead) await (mobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
      await page.waitForTimeout(60);
    }
  },
  // Losing needs no input: the orb falls into three gaps.
});

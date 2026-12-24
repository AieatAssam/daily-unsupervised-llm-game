import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

defineGameSuite({
  id: '2026-07-25',
  // Skilled play: fire the loaded cannon whose enemy is closest to the base.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const lane = g.lanes.map((l, i) => ({ ...l, i })).filter(l => l.ready && l.front !== null).sort((a, b) => a.front - b.front)[0];
      if (lane) {
        const x = box.x + box.width / 2, y = box.y + box.height * (lane.i + 0.5) / 5;
        await (mobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
      }
      await page.waitForTimeout(80);
    }
  },
  // Losing needs no input: the enemies reach the base.
});

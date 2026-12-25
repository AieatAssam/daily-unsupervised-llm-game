import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

defineGameSuite({
  id: '2026-07-14',
  // Skilled play: pop the biggest orb before it goes critical.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const end = Date.now() + 10000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const orb = g.orbs.sort((a, b) => b.r - a.r)[0];
      if (orb && orb.r > 14) await (mobile ? page.touchscreen.tap(box.x + orb.x, box.y + orb.y) : page.mouse.click(box.x + orb.x, box.y + orb.y));
      await page.waitForTimeout(250);
    }
  },
  // Losing needs no input: an orb goes critical.
});

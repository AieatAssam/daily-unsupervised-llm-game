import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

defineGameSuite({
  id: '2026-06-01',
  // Skilled play: shoot each disc a little ahead of where it is.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const { phase, discs } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const spot = discs.map(d => ({ x: d.x + d.vx * 2, y: d.y + d.vy * 2 }))
        .find(d => d.x > 5 && d.x < box.width - 5 && d.y > 5 && d.y < box.height - 5);
      if (spot) await (mobile ? page.touchscreen.tap(box.x + spot.x, box.y + spot.y) : page.mouse.click(box.x + spot.x, box.y + spot.y));
      await page.waitForTimeout(60);
    }
  },
  // Losing needs no input: three discs get away.
});

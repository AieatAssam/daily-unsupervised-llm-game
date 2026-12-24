import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

defineGameSuite({
  id: '2026-04-04',
  // Skilled play: change orbit when a beam is close and the other orbit is clear.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const end = Date.now() + 9000;
    while (Date.now() < end) {
      const { phase, danger } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (danger.here < 26 && danger.there > danger.here + 10) {
        await (mobile ? page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2) : page.keyboard.press('Space'));
      }
      await page.waitForTimeout(40);
    }
  },
  // Losing needs no input: a beam sweeps every orbit.
});

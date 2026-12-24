import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

defineGameSuite({
  id: '2026-07-15',
  // Skilled play: stand still to charge and discharge when an enemy is close.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const end = Date.now() + 17000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      if (g.nearest < 130 && g.charge > 0.1) {
        if (mobile) await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 3);
        else await page.keyboard.press('Space');
      }
      await page.waitForTimeout(50);
    }
  },
  // Losing needs no input: the enemies close in.
});

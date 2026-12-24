import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

defineGameSuite({
  id: '2026-04-21',
  // Skilled play: jump to a gem that no lightning is about to hit.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const { phase, gems, threats } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const gem = gems.find(g => threats.every(x => Math.abs(x - g.x) * box.width > 40));
      if (gem) {
        const x = box.x + gem.x * box.width, y = box.y + gem.y * box.height;
        await (mobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
      }
      await page.waitForTimeout(200);
    }
  },
  // Losing: stand where the lightning strikes.
  lose: async page => {
    const box = await canvasBox(page);
    const end = Date.now() + 60000;
    while (Date.now() < end) {
      const { phase, threats } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (threats.length) await page.mouse.click(box.x + threats[0] * box.width, box.y + box.height * 0.8);
      await page.waitForTimeout(150);
    }
  },
});

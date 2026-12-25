import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

defineGameSuite({
  id: '2026-04-15',
  // Skilled play: launch a shockwave beside an enemy every second.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    for (let wave = 0; wave < 8; wave++) {
      const { phase, enemies } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (enemies.length) {
        const x = box.x + enemies[0].x * box.width, y = box.y + enemies[0].y * box.height;
        await (mobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
      }
      await page.waitForTimeout(1000);
    }
  },
  // Losing needs no input: the clock runs out.
});

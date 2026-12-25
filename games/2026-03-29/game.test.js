import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

defineGameSuite({
  id: '2026-03-29',
  // Skilled play: aim a little ahead of the nearest target.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const end = Date.now() + 9000;
    while (Date.now() < end) {
      const { phase, gun, targets, size } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (gun.loaded) {
        const far = t => Math.hypot(t.x - gun.x, t.y - gun.y);
        const t = targets.sort((a, b) => far(a) - far(b))[0];
        const flight = far(t) / 10 + 4;
        const x = box.x + (t.x + t.vx * flight) / size.w * box.width, y = box.y + (t.y + t.vy * flight) / size.h * box.height;
        await (mobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
      }
      await page.waitForTimeout(350);
    }
  },
  // Losing needs no input: the clock runs out.
});

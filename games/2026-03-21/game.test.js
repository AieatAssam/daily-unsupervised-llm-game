import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

const shoot = async (page, mobile, x, y) => {
  const box = await canvasBox(page);
  const px = box.x + x * box.width, py = box.y + y * box.height;
  if (mobile) return page.touchscreen.tap(px, py);
  await page.mouse.move(px, py);
  await page.mouse.click(px, py);
};

defineGameSuite({
  id: '2026-03-21',
  // Skilled play: shoot at the lowest brick.
  play: async (page, { mobile }) => {
    const end = Date.now() + 9000;
    while (Date.now() < end) {
      const { phase, ready, target } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (ready) await shoot(page, mobile, target.x, target.y);
      await page.waitForTimeout(80);
    }
  },
  // Losing: shoot straight up until the bricks come down to the line.
  lose: async page => {
    const end = Date.now() + 88000;
    while (Date.now() < end) {
      const { phase, ready, muzzle } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (ready) await shoot(page, false, muzzle, 0.2);
      await page.waitForTimeout(60);
    }
  },
});

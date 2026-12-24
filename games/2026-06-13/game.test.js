import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

// Steer with the mouse, or with a finger that stays on the screen.
const pointer = async (page, mobile) => {
  if (!mobile) return (x, y) => page.mouse.move(x, y);
  const cdp = await page.context().newCDPSession(page);
  let down = false;
  return async (x, y) => {
    await cdp.send('Input.dispatchTouchEvent', { type: down ? 'touchMove' : 'touchStart', touchPoints: [{ x, y }] });
    down = true;
  };
};

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

defineGameSuite({
  id: '2026-06-13',
  // Skilled play: drift to the nearest crystal that has no void beside it.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const steer = await pointer(page, mobile);
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const { phase, orb, gems, voids } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const gem = gems.filter(g => voids.every(v => gap(g, v) > 60)).sort((a, b) => gap(a, orb) - gap(b, orb))[0];
      if (gem) await steer(box.x + gem.x, box.y + gem.y);
      await page.waitForTimeout(60);
    }
  },
  // Losing: chase the red void.
  lose: async page => {
    const box = await canvasBox(page);
    const end = Date.now() + 60000;
    while (Date.now() < end) {
      const { phase, voids } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      await page.mouse.move(box.x + voids[0].x, box.y + voids[0].y);
      await page.waitForTimeout(60);
    }
  },
});

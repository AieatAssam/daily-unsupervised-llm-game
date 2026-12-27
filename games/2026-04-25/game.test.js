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

defineGameSuite({
  id: '2026-04-25',
  // Skilled play: stay under the puck, a little to one side so that it leaves at an angle.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page), steer = await pointer(page, mobile);
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const { phase, puck } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      await steer(box.x + (puck + 0.03) * box.width, box.y + box.height * 0.85);
      await page.waitForTimeout(40);
    }
  },
  // Losing: park the paddle in a corner and let the serves in. Math.random is
  // pinned so that each serve goes straight down the middle, otherwise five
  // conceded goals can take longer than the suite is willing to wait.
  lose: async page => {
    const box = await canvasBox(page);
    await page.evaluate(() => { Math.random = () => 0.5; });
    await page.mouse.move(box.x + 0.03 * box.width, box.y + box.height * 0.85);
  },
});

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
  id: '2026-04-20',
  // Skilled play: lean against the load, and bring the outermost blocks back to the middle.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page), steer = await pointer(page, mobile);
    const end = Date.now() + 13000;
    while (Date.now() < end) {
      const { phase, blocks, pull } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const at = blocks.map(b => b.at);
      const middle = blocks.length ? (Math.min(...at) + Math.max(...at)) / 2 : 0;
      const lean = 0.5 - pull - middle * 0.2 - (blocks[0]?.speed || 0) * 0.15;
      await steer(box.x + Math.min(0.98, Math.max(0.02, lean)) * box.width, box.y + box.height * 0.6);
      await page.waitForTimeout(40);
    }
  },
  // Losing: tilt the beam all the way.
  lose: async page => {
    const box = await canvasBox(page);
    await page.mouse.move(box.x + box.width * 0.99, box.y + box.height * 0.6);
  },
});

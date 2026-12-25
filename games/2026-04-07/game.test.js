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
  id: '2026-04-07',
  // Skilled play: hold fire under the lowest of the swarm, and step aside for a shot.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const steer = await pointer(page, mobile);
    const y = box.y + box.height * 0.9;
    await steer(box.x + box.width / 2, y);
    if (!mobile) await page.mouse.down();
    const end = Date.now() + 9000;
    while (Date.now() < end) {
      const { phase, swarm, shots } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const clear = x => shots.every(s => s.y < 0.6 || Math.abs(s.x - x) > 0.07);
      const target = swarm.sort((a, b) => b.y - a.y || Math.abs(a.x - 0.5) - Math.abs(b.x - 0.5)).find(e => clear(e.x));
      if (target) await steer(box.x + target.x * box.width, y);
      await page.waitForTimeout(60);
    }
    if (!mobile) await page.mouse.up();
  },
  // Losing: fly under every shot.
  lose: async page => {
    const box = await canvasBox(page);
    const end = Date.now() + 85000;
    while (Date.now() < end) {
      const { phase, shots } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const next = shots.filter(s => s.y < 0.88).sort((a, b) => b.y - a.y)[0];
      if (next) await page.mouse.move(box.x + next.x * box.width, box.y + box.height * 0.9);
      await page.waitForTimeout(50);
    }
  },
});

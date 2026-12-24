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
  id: '2026-03-23',
  // Skilled play: land on the highest platform that this jump reaches.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const steer = mobile && await pointer(page, true);
    const end = Date.now() + 9000;
    let held = null;
    while (Date.now() < end) {
      const { phase, ball, platforms } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const top = ball.vy < 0 ? ball.y - ball.vy ** 2 / 0.9 : ball.y;
      const goal = platforms.filter(p => p.y > top + 25).sort((a, b) => a.y - b.y)[0];
      const x = goal ? goal.x + goal.w / 2 : 200;
      if (mobile) await steer(box.x + x / 400 * box.width, box.y + box.height * 0.8);
      else {
        const gap = x - ball.x - ball.vx * 4;
        const key = gap > 12 ? 'ArrowRight' : gap < -12 ? 'ArrowLeft' : null;
        if (key !== held) {
          if (held) await page.keyboard.up(held);
          if (key) await page.keyboard.down(key);
          held = key;
        }
      }
      await page.waitForTimeout(20);
    }
    if (held) await page.keyboard.up(held);
  },
  // Losing: steer round every platform on the way down.
  lose: async page => {
    const end = Date.now() + 80000;
    let held = null;
    while (Date.now() < end) {
      const { phase, ball, platforms } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const under = platforms.filter(p => p.y > ball.y).sort((a, b) => a.y - b.y)[0];
      let key = null;
      if (under && ball.x > under.x - 25 && ball.x < under.x + under.w + 25) key = ball.x < under.x + under.w / 2 ? 'ArrowLeft' : 'ArrowRight';
      if (key !== held) {
        if (held) await page.keyboard.up(held);
        if (key) await page.keyboard.down(key);
        held = key;
      }
      await page.waitForTimeout(20);
    }
    if (held) await page.keyboard.up(held);
  },
});

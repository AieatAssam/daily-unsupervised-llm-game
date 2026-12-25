import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

// Tilt the rope: -1 is hard left, 1 is hard right. On a phone the finger stays down.
const tilter = async (page, mobile) => {
  const box = await canvasBox(page);
  const at = lean => ({ x: box.x + box.width * (0.5 + lean * 0.45), y: box.y + box.height * 0.8 });
  if (!mobile) return lean => page.mouse.move(at(lean).x, at(lean).y);
  const cdp = await page.context().newCDPSession(page);
  let down = false;
  return async lean => {
    await cdp.send('Input.dispatchTouchEvent', { type: down ? 'touchMove' : 'touchStart', touchPoints: [at(lean)] });
    down = true;
  };
};

defineGameSuite({
  id: '2026-07-29',
  // Skilled play: roll under the nearest gem and away from bombs.
  play: async (page, { mobile }) => {
    const tilt = await tilter(page, mobile);
    const end = Date.now() + 17000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const px = f => f * g.width;
      const bomb = g.items.find(i => i.bomb && i.y > 0.3 && Math.abs(px(i.x - g.ball)) < 60);
      const gem = g.items.filter(i => !i.bomb).sort((a, b) => Math.abs(a.x - g.ball) - Math.abs(b.x - g.ball))[0];
      const goal = bomb ? g.ball + (bomb.x > g.ball ? -0.2 : 0.2) : gem ? gem.x : 0.5;
      await tilt(Math.max(-1, Math.min(1, px(goal - g.ball) / 60)));
      await page.waitForTimeout(40);
    }
  },
  // Losing: tilt the rope until the ball rolls off the end.
  lose: async page => (await tilter(page, false))(1),
});

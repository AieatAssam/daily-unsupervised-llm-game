import { defineGameSuite } from '../../scripts/game-suite.js';

const canvasBox = page => page.locator('canvas').first().boundingBox();

// Drag through the points with the mouse, or with a real finger on a phone.
const drag = async (page, mobile, points) => {
  if (!mobile) {
    await page.mouse.move(points[0].x, points[0].y);
    await page.mouse.down();
    for (const p of points.slice(1)) await page.mouse.move(p.x, p.y);
    await page.mouse.up();
    return;
  }
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] });
  await touch('touchStart', points[0]);
  for (const p of points.slice(1)) await touch('touchMove', p);
  await touch('touchEnd');
  await cdp.detach();
};

const shoot = async (page, mobile, pull) => {
  await page.waitForFunction(() => window.__game.ready || window.__game.phase === 'over', null, { timeout: 20000 });
  if (await page.evaluate(() => window.__game.phase) !== 'playing') return;
  const box = await canvasBox(page);
  const at = ([x, y]) => ({ x: box.x + x / 800 * box.width, y: box.y + y / 500 * box.height });
  const [x, y] = [118, 388];
  await drag(page, mobile, [[x, y], [x + pull[0] / 2, y + pull[1] / 2], [x + pull[0], y + pull[1]]].map(at));
};

defineGameSuite({
  id: '2026-06-03',
  // Skilled play: three flat, hard shots into the front of the wall.
  play: async (page, { mobile }) => {
    for (const pull of [[-86, 16], [-86, 20], [-86, 24]]) await shoot(page, mobile, pull);
    await page.waitForFunction(() => window.__game.score > 0, null, { timeout: 10000 });
  },
  // Losing: let the ball drop off the sling until no shots are left.
  lose: async page => {
    for (let i = 0; i < 6 && await page.evaluate(() => window.__game.phase) === 'playing'; i++) {
      await shoot(page, false, [0, -10]);
      await page.waitForTimeout(100);
    }
  },
});

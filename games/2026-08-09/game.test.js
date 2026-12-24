import { defineGameSuite } from '../../scripts/game-suite.js';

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

const ARROWS = [['ArrowLeft', 'x', -1], ['ArrowRight', 'x', 1], ['ArrowUp', 'y', -1], ['ArrowDown', 'y', 1]];
// Fly along the direction that `aim` gives, with the keys.
const fly = async (page, aim, ms) => {
  const held = new Set();
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const g = await page.evaluate(() => window.__game);
    const dir = g.phase === 'playing' && g.enemies.length ? aim(g) : { x: 0, y: 0 };
    for (const [key, axis, sign] of ARROWS) {
      const want = dir[axis] * sign > 0.3;
      if (want !== held.has(key)) {
        await (want ? page.keyboard.down(key) : page.keyboard.up(key));
        want ? held.add(key) : held.delete(key);
      }
    }
    if (g.phase !== 'playing') return;
    await page.waitForTimeout(40);
  }
  for (const key of held) await page.keyboard.up(key);
};
const toNearest = g => g.enemies
  .map(e => ({ x: e.x - g.ship.x, y: e.y - g.ship.y, d: Math.hypot(e.x - g.ship.x, e.y - g.ship.y) || 1 }))
  .sort((a, b) => a.d - b.d).map(e => ({ x: e.x / e.d, y: e.y / e.d, d: e.d }))[0];

defineGameSuite({
  id: '2026-08-09',
  // Skilled play: back away from the nearest enemy while the gun does its work.
  play: async (page, { mobile }) => {
    if (!mobile) {
      return fly(page, g => {
        const e = toNearest(g);
        return e.d < 160 ? { x: -e.x, y: -e.y } : { x: 0, y: 0 };
      }, 8000);
    }
    const end = Date.now() + 9000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const x = g.arena.x + g.arena.w / 2, y = g.arena.y + g.arena.h / 2;
      await drag(page, true, [{ x, y }, { x: x + 40, y }, { x, y: y + 40 }, { x: x - 40, y }, { x, y: y - 40 }]);
      await page.waitForTimeout(100);
    }
  },
  // Losing: ram the nearest enemy.
  lose: page => fly(page, toNearest, 85000),
});

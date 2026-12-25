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

defineGameSuite({
  id: '2026-08-05',
  // Skilled play: slash across an orb that has no bomb near it.
  play: async (page, { mobile }) => {
    const end = Date.now() + 9000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const orb = g.orbs.find(o => !o.bomb && o.y < g.height - 60
        && !g.orbs.some(b => b.bomb && Math.hypot(b.x - o.x, b.y - o.y) < 140));
      if (orb) {
        const x = orb.x + orb.vx * 2, y = orb.y + orb.vy * 2;
        await drag(page, mobile, [-45, -15, 15, 45].map(dx => ({ x: x + dx, y })));
      }
      await page.waitForTimeout(30);
    }
  },
  // Losing needs no input: three orbs fall past.
});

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

defineGameSuite({
  id: '2026-06-08',
  // Skilled play: slash the oldest orb the way its arrow points.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const end = Date.now() + 10000;
    while (Date.now() < end) {
      const { phase, orbs } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (orbs.length) {
        const { x, y, dir } = orbs[0];
        const dx = Math.cos(dir * Math.PI / 180), dy = Math.sin(dir * Math.PI / 180);
        await drag(page, mobile, [-50, 0, 50].map(d => ({ x: box.x + x + dx * d, y: box.y + y + dy * d })));
      }
      await page.waitForTimeout(100);
    }
  },
  // Losing needs no input: three orbs expire.
});

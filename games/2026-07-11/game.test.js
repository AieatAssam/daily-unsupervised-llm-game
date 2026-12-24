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
  id: '2026-07-11',
  // Skilled play: cut each shape through its centre.
  play: async (page, { mobile }) => {
    const box = await canvasBox(page);
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const s = g.shapes.find(s => s.x > 60 && s.y > 60 && s.x < box.width - 60 && s.y < box.height - 60);
      if (s) {
        // Cut along the shape's path, so that its movement does not spoil the aim.
        const v = Math.hypot(s.vx, s.vy), dx = s.vx / v * 50, dy = s.vy / v * 50;
        await drag(page, mobile, [-1, 0, 1].map(k => ({ x: box.x + s.x + k * dx, y: box.y + s.y + k * dy })));
      }
      await page.waitForTimeout(200);
    }
  },
  // Losing needs no input: the round ends when its 90 seconds are up.
});

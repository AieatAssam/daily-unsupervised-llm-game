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
  id: '2026-07-08',
  // Skilled play: the first webs are wheels, so put the hub in the middle and the rest in a circle round it.
  play: async (page, { mobile }) => {
    const { width, height } = page.viewportSize();
    const ring = Math.min(width, height) * 0.32;
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const { phase, web } = await page.evaluate(() => window.__game);
      if (phase !== 'playing' || web.level > 2) break;
      const count = web.nodes.length - 1;
      const homes = web.nodes.map((_, i) => i === 0 ? { x: width / 2, y: height / 2 } : {
        x: width / 2 + ring * Math.cos(i / count * Math.PI * 2), y: height / 2 + ring * Math.sin(i / count * Math.PI * 2),
      });
      const i = web.done ? -1 : web.nodes.findIndex((n, i) => Math.hypot(n.x - homes[i].x, n.y - homes[i].y) > 8);
      if (i >= 0) await drag(page, mobile, [web.nodes[i], homes[i]]);
      await page.waitForTimeout(100);
    }
  },
  // Losing needs no input: the time runs out.
});

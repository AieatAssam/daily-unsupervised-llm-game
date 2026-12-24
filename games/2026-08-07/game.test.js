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

// Pull back from the launcher so that the orb flies towards the spot.
const shoot = async (page, mobile, spot) => {
  const g = await page.evaluate(() => window.__game);
  if (!g.aiming) return page.waitForTimeout(60);
  const to = spot(g), dx = to.x - g.launcher.x, dy = to.y - g.launcher.y, d = Math.hypot(dx, dy) || 1;
  await drag(page, mobile, [30, 60].map(pull => ({ x: g.launcher.x - dx / d * pull, y: g.launcher.y - dy / d * pull })));
  await page.waitForTimeout(100);
};
const playing = page => page.evaluate(() => window.__game.phase === 'playing');

defineGameSuite({
  id: '2026-08-07',
  // Skilled play: shoot straight at the target.
  play: async (page, { mobile }) => {
    const end = Date.now() + 9000;
    while (Date.now() < end && await playing(page)) await shoot(page, mobile, g => g.target);
  },
  // Losing: fire the orbs off the bottom of the screen.
  lose: async page => {
    const end = Date.now() + 60000;
    while (Date.now() < end && await playing(page)) await shoot(page, false, g => ({ x: g.launcher.x, y: g.launcher.y + 50 }));
  },
});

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
  id: '2026-04-24',
  // Skilled play: jump the spikes and slide under the bars.
  play: async (page, { mobile }) => {
    const { width, height } = page.viewportSize();
    const at = { x: width / 2, y: height / 4 };
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const { phase, running, next } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (running && next?.type === 'spike' && next.in < 14) {
        await (mobile ? page.touchscreen.tap(at.x, at.y) : page.keyboard.press('Space'));
      } else if (running && next?.type === 'bar' && next.in < (mobile ? 26 : 16)) {
        await (mobile ? drag(page, true, [at, { x: at.x, y: at.y + 60 }]) : page.keyboard.press('ArrowDown'));
      }
      await page.waitForTimeout(25);
    }
  },
  // Losing needs no input: the first spike or bar ends the run.
});

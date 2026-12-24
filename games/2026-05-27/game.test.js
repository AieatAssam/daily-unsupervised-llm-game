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
  id: '2026-05-27',
  // Skilled play: drag through a few of the hidden words.
  play: async (page, { mobile }) => {
    await page.waitForTimeout(500);
    for (let i = 0; i < 4; i++) {
      const word = await page.evaluate(() => window.__game.phase === 'playing' && window.__game.hidden[0]);
      if (!word) break;
      await drag(page, mobile, word);
      await page.waitForTimeout(2000);
    }
  },
  // Losing needs no input: the clock runs out.
});

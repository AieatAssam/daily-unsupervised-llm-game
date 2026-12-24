import { defineGameSuite } from '../../scripts/game-suite.js';

// Steer with the mouse, or with a finger that stays on the screen.
const pointer = async (page, mobile) => {
  if (!mobile) return (x, y) => page.mouse.move(x, y);
  const cdp = await page.context().newCDPSession(page);
  let down = false;
  return async (x, y) => {
    await cdp.send('Input.dispatchTouchEvent', { type: down ? 'touchMove' : 'touchStart', touchPoints: [{ x, y }] });
    down = true;
  };
};

// Keep the basket where `worth` finds the most, looking at the balls every few frames.
const follow = async (page, mobile, ms, worth) => {
  const { width, height } = page.viewportSize();
  const steer = await pointer(page, mobile);
  const spots = Array.from({ length: 41 }, (_, i) => 50 + i * (width - 100) / 40);
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const { phase, balls } = await page.evaluate(() => window.__game);
    if (phase !== 'playing') break;
    const falling = balls.filter(b => b.y < height - 30).map(b => ({ x: b.x, high: b.y / height, good: b.good }));
    const best = spots.map(x => ({ x, v: worth(falling.map(b => ({ ...b, gap: Math.abs(b.x - x) }))) })).sort((a, b) => b.v - a.v)[0];
    await steer(best.x, height - 60);
    await page.waitForTimeout(50);
  }
};
const total = (balls, value) => balls.reduce((sum, b) => sum + value(b), 0);

defineGameSuite({
  id: '2026-03-24',
  // Skilled play: catch the balls of the basket's colour and keep clear of the others.
  play: (page, { mobile }) => follow(page, mobile, 12000,
    balls => total(balls, b => b.good ? (b.gap < 45 ? b.high : 0) : (b.gap < 85 && b.high > 0.6 ? -5 : 0))),
  // Losing: catch every other colour.
  lose: page => follow(page, false, 80000, balls => total(balls, b => !b.good && b.gap < 45 ? b.high : 0)),
});

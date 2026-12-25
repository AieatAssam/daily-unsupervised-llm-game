import { defineGameSuite } from '../../scripts/game-suite.js';

// Where to click so that a quick shot from the gun meets the target: the ball leaves at about
// 19.8 pixels a step and falls 0.28 faster each step. A click takes some 6 steps to arrive.
const aim = (target, { width, height }) => {
  const gun = { x: width / 2, y: height - 70 };
  let best = null;
  for (let n = 4; n < 60; n++) {
    const x = target.x + target.vx * (n + 6), y = target.y + target.vy * (n + 6);
    if (x < 15 || x > width - 15) break;
    const vx = (x - gun.x) / n, vy = (y - gun.y - 0.14 * n * (n - 1)) / n;
    const off = Math.abs(Math.hypot(vx, vy) - 19.8);
    if (vy < 0 && off < 1 && (!best || off < best.off)) best = { x: gun.x + vx * 7, y: gun.y + vy * 7, off };
  }
  return best;
};

defineGameSuite({
  id: '2026-05-13',
  // Skilled play: lead each target and shoot.
  play: async (page, { mobile }) => {
    const end = Date.now() + 13000;
    while (Date.now() < end) {
      const { phase, targets } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const shot = targets.map(t => aim(t, page.viewportSize())).filter(Boolean).sort((a, b) => a.off - b.off)[0];
      if (shot) await (mobile ? page.touchscreen.tap(shot.x, shot.y) : page.mouse.click(shot.x, shot.y));
      await page.waitForTimeout(250);
    }
  },
  // Losing needs no input: three targets escape.
});

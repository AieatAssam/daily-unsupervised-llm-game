import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-03-02',
  // Skilled play: for the lowest ball, drop a short paddle where it will be,
  // angled so the bounce heads toward the nearest target.
  play: async (page, { mobile }) => {
    const end = Date.now() + 15000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const ball = [...g.balls].sort((a, b) => b.y - a.y)[0];
      if (!ball || !g.targets.length || ball.y < 40) { await page.waitForTimeout(40); continue; }
      const T = 0.3;
      const px = ball.x + ball.vx * T, py = ball.y + ball.vy * T + 0.5 * g.gravity * T * T;
      const vx = ball.vx, vy = ball.vy + g.gravity * T;
      const tgt = [...g.targets].sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];
      const sp = Math.hypot(vx, vy), dl = Math.hypot(tgt.x - px, tgt.y - py) || 1;
      let nx = (tgt.x - px) / dl * sp - vx, ny = (tgt.y - py) / dl * sp - vy;
      const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      const tx = -ny * 60, ty = nx * 60;
      await page.mouse.move(px - tx, py - ty);
      await page.mouse.down();
      await page.mouse.move(px + tx, py + ty, { steps: 3 });
      await page.mouse.up();
      await page.waitForTimeout(450);
    }
  },
  // Losing needs no input: unhandled balls fall off the bottom.
});

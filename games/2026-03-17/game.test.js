import { defineGameSuite } from '../../scripts/game-suite.js';

const R = 13;
const unit = (from, to) => {
  const d = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  return { x: (to.x - from.x) / d, y: (to.y - from.y) / d, d };
};

// The straightest pot on the table: aim the cue ball at the spot just behind a ball.
function bestShot({ cue, balls, pockets }) {
  let best = null;
  for (const ball of balls) {
    for (const pocket of pockets) {
      const out = unit(ball, pocket);
      const ghost = { x: ball.x - out.x * 2 * R, y: ball.y - out.y * 2 * R };
      const aim = unit(cue, ghost);
      const straight = aim.x * out.x + aim.y * out.y;
      const value = straight * 900 - out.d - aim.d * 0.5;
      if (straight > 0.2 && (!best || value > best.value)) best = { ...aim, value, reach: aim.d + out.d };
    }
  }
  return best ?? unit(cue, balls[0]);
}

defineGameSuite({
  id: '2026-03-17',
  play: async (page) => {
    const { width, height } = page.viewportSize();
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const s = await page.evaluate(() => {
        const g = window.__game;
        return { phase: g.phase, ready: g.ready, cue: g.cue, balls: g.balls, pockets: g.pockets };
      });
      if (s.phase !== 'playing') break;
      if (s.ready && s.cue && s.balls.length) {
        const shot = bestShot(s);
        // drag length sets the power; keep the pointer on the screen
        let len = Math.min(200, 70 + (shot.reach ?? shot.d) * 0.3);
        while (len > 20 && (s.cue.x + shot.x * len < 2 || s.cue.x + shot.x * len > width - 2
          || s.cue.y + shot.y * len < 2 || s.cue.y + shot.y * len > height - 2)) len -= 8;
        await page.mouse.move(s.cue.x, s.cue.y);
        await page.mouse.down();
        await page.mouse.move(s.cue.x + shot.x * len, s.cue.y + shot.y * len, { steps: 4 });
        await page.mouse.up();
      }
      await page.waitForTimeout(150);
    }
  },
  // Losing needs no input: the clock runs out.
});

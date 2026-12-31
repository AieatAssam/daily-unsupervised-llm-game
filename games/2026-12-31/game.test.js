import { defineGameSuite } from '../../scripts/game-suite.js';

const PLAY = '[data-testid="play-area"]';

// Angle (deg, same convention as window.__game.aim) from the cradle to a brick,
// or null if the brick is outside the launcher's sweep. Prefers gold bricks and
// bricks near the current aim, so the bot waits as little as possible.
function pickTarget(g) {
  const originX = g.cradle.x;
  const originY = g.cradle.y - 6; // ball rests on the bar
  let best = null;
  for (const b of g.bricks) {
    const dx = b.x + b.w / 2 - originX;
    const dy = b.y + b.h / 2 - originY;
    const ang = (Math.atan2(dx, -dy) * 180) / Math.PI;
    if (Math.abs(ang) > 62) continue;
    const cost = Math.abs(ang - g.aim) - (b.gold ? 40 : 0);
    if (!best || cost < best.cost) best = { ang, cost };
  }
  return best;
}

defineGameSuite({
  id: '2026-12-31',
  // Launch when the aim line points at a brick; the ball bounces back to the bar
  // on its own, so the bot re-aims after each catch and keeps the run going.
  play: async (page, { mobile }) => {
    const canvas = page.locator(PLAY);
    const deadline = Date.now() + 14000;
    while (Date.now() < deadline) {
      const g = await page.evaluate(() => window.__game);
      if (!g || g.phase !== 'playing') break;
      if (g.ball.state !== 'ready') {
        await page.waitForTimeout(100);
        continue;
      }
      const target = pickTarget(g);
      if (!target) {
        await page.waitForTimeout(100);
        continue;
      }
      await page
        .waitForFunction(
          want => {
            const q = window.__game;
            return q.phase !== 'playing' || (q.ball.state === 'ready' && Math.abs(q.aim - want) < 3);
          },
          target.ang,
          { timeout: 8000, polling: 16 },
        )
        .catch(() => {});
      if (mobile) await canvas.tap();
      else await canvas.click();
      await page.waitForTimeout(150);
    }
  },
  // No lose(): a player who never launches watches the bricks descend to the
  // danger line, which ends the run in roughly 70 seconds.
});

import { defineGameSuite } from '../../scripts/game-suite.js';

// Mirrors the in-game physics so the bot can budget its swipes.
const KICK = 200;
const massOf = bees => 1 + (bees - 3) * 0.045;

defineGameSuite({
  id: '2026-12-12',
  // Swipe-only bot: P-controls the swarm's vertical velocity toward the centre of
  // the next hedge gap, spending one kick (a 30px vertical swipe) when the
  // velocity error is worth correcting. Works the same with mouse or touch.
  play: async (page) => {
    const box = await page.locator('[data-testid="play-area"]').boundingBox();
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    const deadline = Date.now() + 14000;

    while (Date.now() < deadline) {
      const s = await page.evaluate(() => {
        const g = window.__game;
        if (!g || g.phase !== 'playing' || !g.swarm) return null;
        const next = (g.walls || []).find(w => w.x + w.w > g.swarm.x - g.swarm.r);
        return {
          y: g.swarm.y,
          vy: g.swarm.vy,
          bees: g.bees,
          gapY: next ? next.cy : 300,
        };
      });
      if (!s) break;

      const desired = Math.max(-200, Math.min(200, (s.gapY - s.y) * 1.4));
      const diff = desired - s.vy;
      const kickDv = KICK / massOf(s.bees);
      if (Math.abs(diff) > 0.5 * kickDv) {
        const dir = Math.sign(diff);
        await page.mouse.move(cx, cy);
        await page.mouse.down();
        await page.mouse.move(cx, cy + dir * 30, { steps: 1 });
        await page.mouse.up();
      }
      await page.waitForTimeout(60);
    }
  },
  // No lose(): with no input the swarm sags into the floor, and touching the
  // floor or ceiling costs lives, so an idle player loses within ~10s.
});

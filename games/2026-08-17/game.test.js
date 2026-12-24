import { defineGameSuite } from '../../scripts/game-suite.js';

const steer = async (page, pick, ms, mobile) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const g = await page.evaluate(() => window.__game);
    if (g.phase !== 'playing') break;
    const next = pick(g).filter(p => p.y < g.player.y).sort((a, b) => b.y - a.y)[0];
    if (next) {
      const x = g.arena.x + next.x, y = g.arena.y + g.arena.h * 0.8;
      await (mobile ? page.touchscreen.tap(x, y) : page.mouse.move(x, y));
    }
    await page.waitForTimeout(40);
  }
};

defineGameSuite({
  id: '2026-08-17',
  // Skilled play: catch the lowest photon that has no hazard near it.
  play: (page, { mobile }) => steer(page, g => g.photons.filter(p =>
    !g.hazards.some(h => Math.abs(h.x - p.x) < 50 && Math.abs(h.y - p.y) < 120)), 10000, mobile),
  // Losing: steer into every hazard.
  lose: page => steer(page, g => g.hazards, 80000),
});

import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-11-06',
  // Skilled play: keep firing at whichever enemy is closest to the ship.
  play: async page => {
    const aim = async () => {
      const g = await page.evaluate(() => window.__game);
      const { ship } = g;
      const near = g.enemies
        .map(e => ({ dx: e.x - ship.x, dy: e.y - ship.y, d: Math.hypot(e.x - ship.x, e.y - ship.y) }))
        .sort((a, b) => a.d - b.d)[0];
      if (near) await page.mouse.move(ship.x + (near.dx / near.d) * 60, ship.y + (near.dy / near.d) * 60);
      else await page.mouse.move(ship.x, ship.y - 60);
      return g.phase === 'playing';
    };
    await aim();
    await page.mouse.down();
    const end = Date.now() + 10000;
    while (Date.now() < end && await aim()) await page.waitForTimeout(60);
    await page.mouse.up();
  },
  // Losing needs no input: the swarm homes in on an idle ship.
});

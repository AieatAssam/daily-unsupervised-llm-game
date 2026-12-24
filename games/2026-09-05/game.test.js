import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-09-05',
  // Skilled play: point each guard at the nearest shard on its side.
  play: async (page, { mobile }) => {
    const end = Date.now() + 10000;
    while (Date.now() < end) {
      const { phase, guard, shards } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const coming = shards.filter(s => s.dist > guard.radius).sort((a, b) => a.dist - b.dist);
      for (const left of [true, false]) {
        const s = coming.find(c => Math.cos(c.theta) < 0 === left);
        if (!s) continue;
        const x = guard.x + Math.cos(s.theta) * guard.radius, y = guard.y + Math.sin(s.theta) * guard.radius;
        await (mobile ? page.touchscreen.tap(x, y) : page.mouse.move(x, y));
      }
      await page.waitForTimeout(40);
    }
  },
  // Losing needs no input: guards that never move let most shards through.
});

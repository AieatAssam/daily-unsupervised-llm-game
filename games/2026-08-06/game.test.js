import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-08-06',
  // Skilled play: stay near the middle of the tunnel and go around the mines.
  play: async (page, { mobile }) => {
    const end = Date.now() + 8000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const mine = g.hazards.find(h => h.x > g.shipX - 30 && h.x < g.shipX + 260);
      let y = g.center;
      if (mine && Math.abs(mine.y - y) < 60) y = mine.y + (mine.y > g.center ? -65 : 65);
      await (mobile ? page.touchscreen.tap(g.shipX, y) : page.mouse.move(g.shipX, y));
      await page.waitForTimeout(40);
    }
  },
  // Losing: steer into the wall.
  lose: async page => {
    await page.mouse.move(200, 5);
    await page.mouse.move(210, 2);
  },
});

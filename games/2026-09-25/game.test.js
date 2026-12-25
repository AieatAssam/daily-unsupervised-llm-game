import { defineGameSuite } from '../../scripts/game-suite.js';

const steer = async (page, pick, ms, mobile) => {
  const end = Date.now() + ms;
  let down = false;
  while (Date.now() < end) {
    const g = await page.evaluate(() => window.__game);
    if (g.phase !== 'playing') break;
    const to = pick(g);
    if (to && mobile) {
      await page.touchscreen.tap(g.field.x + to.x, g.field.y + to.y);
      await page.waitForTimeout(150);
    } else if (to) {
      await page.mouse.move(g.field.x + to.x, g.field.y + to.y);
      if (!down) await page.mouse.down();
      down = true;
    }
    await page.waitForTimeout(30);
  }
  if (down) await page.mouse.up();
};
const nearestMine = g => g.mines
  .map(m => ({ ...m, d: Math.hypot(m.x - g.ship.x, m.y - g.ship.y) }))
  .sort((a, b) => a.d - b.d)[0];

defineGameSuite({
  id: '2026-09-25',
  // Skilled play: fly to the cargo, then to the beacon.
  play: (page, { mobile }) => steer(page, g => g.goal, 12000, mobile),
  // Losing: chase the nearest mine.
  lose: page => steer(page, nearestMine, 80000),
});

import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-10-13',
  // Skilled play: tilt towards the middle of the next gap, allowing for drift.
  play: async page => {
    const end = Date.now() + 17000;
    let held = 0;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const off = g.goal - (g.ball.x + g.ball.vx * 0.35);
      const want = Math.abs(off) < 12 ? 0 : Math.sign(off);
      if (want !== held) {
        if (held) await page.mouse.up();
        if (want) {
          await page.mouse.move(g.field.x + g.field.w * (want < 0 ? 0.25 : 0.75), g.field.y + g.field.h * 0.4);
          await page.mouse.down();
        }
        held = want;
      }
      await page.waitForTimeout(20);
    }
    if (held) await page.mouse.up();
  },
  // Losing: lean on the left wall, away from most of the gaps.
  lose: async page => {
    const { field } = await page.evaluate(() => window.__game);
    await page.mouse.move(field.x + field.w * 0.25, field.y + field.h * 0.4);
    await page.mouse.down();
    await page.waitForFunction(() => window.__game.phase === 'over', null, { timeout: 80000 });
    await page.mouse.up();
  },
});

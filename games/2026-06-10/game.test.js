import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-06-10',
  // Skilled play: hold the pointer at the height that matches the target wave.
  play: async page => {
    const end = Date.now() + 10000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      await page.mouse.move(150, g.targetY);
      await page.waitForTimeout(100);
    }
  },
  // Losing: stay at the end of the range furthest from the target.
  lose: async page => {
    const { height } = page.viewportSize();
    for (let i = 0; i < 300; i++) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase === 'over') break;
      await page.mouse.move(150, g.targetY > height / 2 ? 1 : height - 1);
      await page.waitForTimeout(200);
    }
  },
});

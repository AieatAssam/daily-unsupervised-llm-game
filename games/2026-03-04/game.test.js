import { defineGameSuite } from '../../scripts/game-suite.js';

const drop = (page, mobile) => (mobile ? page.touchscreen.tap(187, 300) : page.keyboard.press('Space'));

defineGameSuite({
  id: '2026-03-04',
  // Skilled play: drop when the sliding block lines up with the stack top.
  play: async (page, { mobile }) => {
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      if (g.mov && g.top && !g.locked && Math.abs(g.mov.x - g.top.x) < 6) {
        await drop(page, mobile);
        await page.waitForTimeout(150);
      } else await page.waitForTimeout(4);
    }
  },
  // Losing: drop while the block is far from the stack until one misses entirely.
  lose: async page => {
    const end = Date.now() + 60000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase === 'over') return;
      if (g.mov && g.top && !g.locked && Math.abs(g.mov.x - g.top.x) > Math.min(g.top.w * 1.05, 0.75 * Math.max(g.top.x, 400 - g.top.w - g.top.x))) {
        await page.keyboard.press('Space');
        await page.waitForTimeout(120);
      } else await page.waitForTimeout(4);
    }
  },
});

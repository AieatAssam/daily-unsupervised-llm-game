import { defineGameSuite } from '../../scripts/game-suite.js';

// One cell at a time: `count` steps, stopping early if an enemy cuts the trail.
const walk = async (page, mobile, key, count) => {
  for (let i = 0; i < count; i++) {
    const { phase, at } = await page.evaluate(() => window.__game);
    if (phase !== 'playing' || at.stuck) return false;
    await (mobile ? page.getByTestId(key).tap() : page.keyboard.press(key));
    await page.waitForFunction(({ row, col }) => window.__game.at.row !== row || window.__game.at.col !== col, at, { timeout: 1500 }).catch(() => {});
  }
  return true;
};

defineGameSuite({
  id: '2026-04-10',
  // Skilled play: fence off small areas along the top edge.
  play: async (page, { mobile }) => {
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const { phase, at } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (at.stuck || at.col > 32) { await page.waitForTimeout(100); if (at.col > 32) break; continue; }
      await walk(page, mobile, 'ArrowDown', 4) && await walk(page, mobile, 'ArrowRight', 4) && await walk(page, mobile, 'ArrowUp', 4);
    }
  },
  // Losing: leave a long trail out for the enemies.
  lose: async page => {
    const end = Date.now() + 100000;
    while (Date.now() < end) {
      const { phase, at } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (!at.stuck && at.row < 16) await walk(page, false, 'ArrowDown', 1);
      else await page.waitForTimeout(100);
    }
  },
});

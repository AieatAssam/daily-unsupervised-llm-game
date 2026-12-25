import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-10-28',
  // Skilled play: draw to about 60% of the threshold, then bank.
  play: async (page, { mobile }) => {
    const end = Date.now() + 10000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const button = page.locator(`[data-testid="${g.total >= g.threshold * 0.6 ? 'bank' : 'draw'}-btn"]`);
      await (mobile ? button.tap() : button.click());
      await page.waitForTimeout(150);
    }
  },
  // Losing: keep drawing past the threshold. The timer alone never costs a life.
  lose: async page => {
    for (let i = 0; i < 80; i++) {
      if (await page.evaluate(() => window.__game.phase) !== 'playing') break;
      await page.locator('[data-testid="draw-btn"]').click({ timeout: 1000 }).catch(() => {});
      await page.waitForTimeout(100);
    }
  },
});

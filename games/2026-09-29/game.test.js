import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-09-29',
  // Skilled play: keep playing cards while there is energy for them.
  play: async (page, { mobile }) => {
    const card = page.locator('[data-testid="card-btn"]:not(.locked)').first();
    const end = Date.now() + 9000;
    while (Date.now() < end) {
      if (await page.evaluate(() => window.__game.phase !== 'playing')) break;
      await (mobile ? card.tap({ timeout: 1000 }) : card.click({ timeout: 1000 })).catch(() => {});
      await page.waitForTimeout(150);
    }
  },
  // Losing: end every turn without playing a card.
  lose: async page => {
    const end = Date.now() + 80000;
    while (Date.now() < end) {
      if (await page.evaluate(() => window.__game.phase !== 'playing')) break;
      await page.getByTestId('end-turn-btn').click({ timeout: 1000 }).catch(() => {});
      await page.waitForTimeout(200);
    }
  },
});

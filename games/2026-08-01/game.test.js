import { defineGameSuite } from '../../scripts/game-suite.js';

const press = async (page, pick, mobile) => {
  const target = await page.evaluate(() => window.__game.target);
  const pad = page.locator(`[data-testid="pad-${pick(target)}"]`);
  await (mobile ? pad.tap() : pad.click());
};

defineGameSuite({
  id: '2026-08-01',
  // Skilled play: answer each beam with the pad of its colour.
  play: async (page, { mobile }) => {
    for (let i = 0; i < 20; i++) {
      if (await page.evaluate(() => window.__game.phase) !== 'playing') break;
      await press(page, t => t, mobile);
      await page.waitForTimeout(300);
    }
  },
  // Only a wrong pad costs a life.
  lose: async page => {
    for (let i = 0; i < 10; i++) {
      if (await page.evaluate(() => window.__game.phase) === 'over') break;
      await press(page, t => (t + 1) % 4);
      await page.waitForTimeout(200);
    }
  },
});

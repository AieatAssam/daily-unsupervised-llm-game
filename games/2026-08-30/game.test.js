import { defineGameSuite } from '../../scripts/game-suite.js';

// Pump each channel to the level that `want` gives it, then lock in.
const mixRound = async (page, want, mobile) => {
  await page.waitForFunction(() => !window.__game.locking || window.__game.phase !== 'playing');
  const g = await page.evaluate(() => window.__game);
  if (g.phase !== 'playing') return false;
  const goal = want(g.target);
  for (const [i, key] of ['r', 'g', 'b'].entries()) {
    for (let n = Math.round(goal[i] / 48); n > 0; n--) {
      if (mobile) await page.locator(`[data-channel="${key}"]`).tap();
      else await page.keyboard.press(key);
    }
  }
  if (mobile) await page.getByTestId('lock-btn').tap();
  else await page.keyboard.press('Space');
  await page.waitForTimeout(400);
  return true;
};

defineGameSuite({
  id: '2026-08-30',
  // Skilled play: match the target colour.
  play: async (page, { mobile }) => {
    for (let i = 0; i < 4; i++) if (!await mixRound(page, t => t, mobile)) break;
  },
  // Losing: lock in the opposite of every target.
  lose: async page => {
    while (await mixRound(page, t => t.map(c => (c < 128 ? 255 : 0)), false));
  },
});

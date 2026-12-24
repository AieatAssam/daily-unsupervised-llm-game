import { defineGameSuite } from '../../scripts/game-suite.js';

const strike = async (page, when, ms, mobile) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const g = await page.evaluate(() => window.__game);
    if (g.phase !== 'playing') break;
    if (when(g)) {
      if (mobile) await page.getByTestId('play-field').tap();
      else await page.keyboard.press('Space');
      await page.waitForTimeout(100);
    }
    await page.waitForTimeout(15);
  }
};

defineGameSuite({
  id: '2026-08-26',
  // Skilled play: strike when the pointer is inside the zone.
  play: (page, { mobile }) => strike(page, g => g.off < g.zone * 0.6, 10000, mobile),
  // Losing: strike when it is far away.
  lose: page => strike(page, g => g.off > g.zone * 1.5, 60000),
});

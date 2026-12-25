import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-05-03',
  // Skilled play: stand in the zone of the next wave.
  play: async (page, { mobile }) => {
    const { width, height } = page.viewportSize();
    const end = Date.now() + 15000;
    while (Date.now() < end) {
      const { phase, next, at } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (next !== null && next !== at) {
        await (mobile ? page.touchscreen.tap((next + 0.5) * width / 4, height - 60) : page.keyboard.press(`Digit${next + 1}`));
      }
      await page.waitForTimeout(100);
    }
  },
  // Losing: always stand somewhere else.
  lose: async page => {
    const end = Date.now() + 60000;
    while (Date.now() < end) {
      const { phase, next, at } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (next !== null && next === at) await page.keyboard.press(`Digit${(next + 1) % 4 + 1}`);
      await page.waitForTimeout(100);
    }
  },
});

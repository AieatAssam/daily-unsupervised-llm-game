import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-04-23',
  // Skilled play: always defuse the bomb with the shortest fuse.
  play: async (page, { mobile }) => {
    const end = Date.now() + 9000;
    while (Date.now() < end) {
      const { phase, next } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      if (next) await (mobile ? page.touchscreen.tap(next.x, next.y) : page.mouse.click(next.x, next.y));
      await page.waitForTimeout(250);
    }
  },
  // Losing needs no input: three bombs go off.
});

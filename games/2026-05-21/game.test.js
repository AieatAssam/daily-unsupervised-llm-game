import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-05-21',
  // Skilled play: pluck from the middle, once a second.
  play: async (page, { mobile }) => {
    const { width, height } = page.viewportSize();
    for (let i = 0; i < 9; i++) {
      await page.waitForTimeout(900);
      await (mobile ? page.touchscreen.tap(width / 2, height / 2) : page.mouse.click(width / 2, height / 2));
    }
    await page.waitForFunction(() => window.__game.score > 0, null, { timeout: 5000 });
  },
  // Losing needs no input: five enemies reach the middle.
});

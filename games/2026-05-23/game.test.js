import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-05-23',
  // Skilled play: fire as the scanner crosses a target.
  play: async (page, { mobile }) => {
    const { width, height } = page.viewportSize();
    for (let i = 0; i < 3; i++) {
      await page.waitForFunction(() => window.__game.aim < 42 || window.__game.phase !== 'playing', null, { timeout: 15000 });
      if (await page.evaluate(() => window.__game.phase) !== 'playing') break;
      await (mobile ? page.touchscreen.tap(width / 2, height / 2) : page.mouse.click(width / 2, height / 2));
      await page.waitForTimeout(300);
    }
  },
  // Losing needs no input: three targets expire.
});

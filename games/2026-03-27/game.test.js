import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-03-27',
  // Skilled play: bounce the lowest falling ball.
  play: async (page, { mobile }) => {
    const { height } = page.viewportSize();
    const end = Date.now() + 9000;
    while (Date.now() < end) {
      const { phase, balls } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const low = balls.filter(b => b.vy > 0 && b.y > height * 0.45 && b.y < height).sort((a, b) => b.y - a.y)[0];
      if (low) await (mobile ? page.touchscreen.tap(low.x, low.y) : page.mouse.click(low.x, low.y));
      await page.waitForTimeout(40);
    }
  },
  // Losing needs no input: three balls drop.
});

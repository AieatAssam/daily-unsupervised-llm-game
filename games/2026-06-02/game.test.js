import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-06-02',
  // Skilled play: pick each flower in full bloom.
  play: async (page, { mobile }) => {
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const { phase, flowers } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const ripe = flowers.find(f => f.grown > 0.56);
      if (ripe) await (mobile ? page.touchscreen.tap(ripe.x, ripe.y) : page.mouse.click(ripe.x, ripe.y));
      await page.waitForTimeout(80);
    }
  },
  // Losing needs no input: three flowers wither.
});

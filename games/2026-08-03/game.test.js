import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-08-03',
  // Skilled play: hook each cyan light as it enters the reel zone.
  play: async (page, { mobile }) => {
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const light = g.lights[0];
      if (light) await (mobile ? page.touchscreen.tap(light.x, light.y) : page.mouse.click(light.x, light.y));
      await page.waitForTimeout(40);
    }
  },
  // Losing needs no input: three lights fall past the hook.
});

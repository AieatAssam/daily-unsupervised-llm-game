import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-02-24',
  // Skilled play: tap each revealed echo target as soon as it appears.
  play: async (page, { mobile }) => {
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const t = await page.evaluate(() => (window.__game.phase === 'playing' ? window.__game.targets[0] : null));
      if (t) {
        if (mobile) await page.touchscreen.tap(t.x, t.y);
        else await page.mouse.click(t.x, t.y);
      } else await page.waitForTimeout(50);
    }
  },
  // Losing needs no input: missed targets cost lives.
});

import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-12-26',
  // Skilled play: vent whichever tank is running hot (above 56), and pre-vent
  // the tank a surge is about to hit. Keeps both tanks in the green band.
  play: async (page, { mobile }) => {
    const deadline = Date.now() + 14000;
    const tap = side => {
      const loc = page.locator(`[data-testid="valve-${side === 'L' ? 'left' : 'right'}"]`);
      return mobile ? loc.tap() : loc.click();
    };
    while (Date.now() < deadline) {
      const s = await page.evaluate(() => window.__game);
      if (!s || s.phase !== 'playing') break;
      let side = null;
      const hot = s.left >= s.right ? 'L' : 'R';
      if (Math.max(s.left, s.right) > 56) side = hot;
      if (s.surge && s.surge.inSec < 0.9) {
        const v = s.surge.side === 'L' ? s.left : s.right;
        if (v > 40) side = s.surge.side;
      }
      if (side) await tap(side);
      else await page.waitForTimeout(40);
    }
  },
  // Idle players burst within ~30s: both tanks climb and surges land unanswered.
});

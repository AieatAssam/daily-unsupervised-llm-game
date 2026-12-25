import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-09-18',
  // Skilled play: cut the wire the instruction names.
  play: async (page, { mobile }) => {
    const end = Date.now() + 9000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      if (g.target >= 0) {
        const wire = page.getByTestId(`wire-btn-${g.target}`);
        await (mobile ? wire.tap() : wire.click());
      }
      await page.waitForTimeout(100);
    }
  },
  // Losing needs no input: every fuse that burns out costs a life.
});

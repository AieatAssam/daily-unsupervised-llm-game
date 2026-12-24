import { defineGameSuite } from '../../scripts/game-suite.js';

const BEATEN_BY = { shield: 'bolt', core: 'shield', bolt: 'core' };

defineGameSuite({
  id: '2026-10-21',
  // Skilled play: the rival counters the sigil you use most, so beat that counter.
  play: async (page, { mobile }) => {
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      if (g.choosing) {
        const uses = move => g.history.filter(m => m === move).length;
        const favourite = ['bolt', 'shield', 'core'].sort((a, b) => uses(b) - uses(a))[0];
        const button = page.locator(`[data-testid="glyph-${BEATEN_BY[BEATEN_BY[favourite]]}"]`);
        await (mobile ? button.tap() : button.click());
      }
      await page.waitForTimeout(100);
    }
  },
  // Losing needs no input: every missed round costs a life.
});

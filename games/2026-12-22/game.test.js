import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-12-22',
  // Skilled play: always type the orb nearest the comet. Its letter is always on screen.
  play: async (page, { mobile }) => {
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const letter = await page.evaluate(() => {
        const g = window.__game;
        if (!g || g.phase !== 'playing' || !g.orbs.length) return null;
        return g.orbs.reduce((a, b) => (b.x < a.x ? b : a)).letter;
      });
      if (letter) {
        if (mobile) await page.locator(`[data-testid="key-${letter}"]`).tap();
        else await page.keyboard.press(letter);
      }
      await page.waitForTimeout(60);
    }
  },
  // Losing needs no input: an idle tail is leaked away within about ten seconds.
});

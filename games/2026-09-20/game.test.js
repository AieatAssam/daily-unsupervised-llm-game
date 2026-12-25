import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-09-20',
  // Skilled play: press the key of the lowest falling letter.
  play: async (page, { mobile }) => {
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const low = g.tiles.filter(t => t.y > 0.05).sort((a, b) => b.y - a.y)[0];
      if (low && mobile) await page.getByTestId(`key-${low.letter.toLowerCase()}-btn`).tap();
      else if (low) await page.keyboard.press(low.letter.toLowerCase());
      await page.waitForTimeout(80);
    }
  },
  // Losing needs no input: three letters reach the floor.
});

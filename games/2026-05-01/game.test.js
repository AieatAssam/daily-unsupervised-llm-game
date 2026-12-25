import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-05-01',
  // Skilled play: a perfect memory, for four pairs.
  play: async (page, { mobile }) => {
    for (let round = 0; round < 4; round++) {
      await page.waitForFunction(() => !window.__game.busy, null, { timeout: 5000 });
      const { phase, cards, found } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const pair = cards.find(id => !found.includes(id));
      for (const i of [cards.indexOf(pair), cards.lastIndexOf(pair)]) {
        const card = page.locator('.card-wrap').nth(i);
        await (mobile ? card.tap() : card.click());
        await page.waitForTimeout(250);
      }
    }
  },
  // Losing needs no input: the clock runs out.
});

import { defineGameSuite } from '../../scripts/game-suite.js';

// The tile whose colour differs from all the others, read from what is on screen.
const oddTile = page => page.evaluate(() => {
  const colours = [...document.querySelectorAll('.game-grid > div')].map(t => getComputedStyle(t).backgroundColor);
  return colours.findIndex(c => colours.indexOf(c) === colours.lastIndexOf(c));
});

defineGameSuite({
  id: '2026-03-12',
  play: async (page, { mobile }) => {
    const end = Date.now() + 10000;
    while (Date.now() < end) {
      if (await page.evaluate(() => window.__game.phase !== 'playing')) break;
      const i = await oddTile(page);
      if (i >= 0) {
        const tile = page.locator('.game-grid > div').nth(i);
        await (mobile ? tile.tap() : tile.click());
      }
      // the next grid appears after the hit animation
      await page.waitForTimeout(800);
    }
  },
  // Losing needs no input: three rounds time out.
});

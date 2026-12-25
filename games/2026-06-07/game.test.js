import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-06-07',
  // Skilled play: the first two levels are one straight push each, starting from behind the crate.
  play: async (page, { mobile }) => {
    const end = Date.now() + 15000;
    while (Date.now() < end) {
      const { phase, level, cargo } = await page.evaluate(() => window.__game);
      if (phase !== 'playing' || level > 2) break;
      if (!cargo.busy) {
        const way = cargo.pad.r < cargo.crate.r ? 'up' : cargo.pad.r > cargo.crate.r ? 'down' : cargo.pad.c < cargo.crate.c ? 'left' : 'right';
        await (mobile ? page.getByTestId(way).tap() : page.keyboard.press(`Arrow${way[0].toUpperCase()}${way.slice(1)}`));
      }
      await page.waitForTimeout(130);
    }
  },
  // Losing needs no input: the time runs out three times.
});

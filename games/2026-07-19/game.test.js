import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-07-19',
  // Skilled play: walk straight to each beacon.
  play: async (page, { mobile }) => {
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      const { phase, pos, goal } = await page.evaluate(() => window.__game);
      if (phase !== 'playing') break;
      const way = goal[0] < pos[0] ? 'Up' : goal[0] > pos[0] ? 'Down' : goal[1] < pos[1] ? 'Left' : 'Right';
      if (mobile) await page.getByTestId(way.toLowerCase()).tap();
      else await page.keyboard.press(`Arrow${way}`);
      await page.waitForTimeout(80);
    }
  },
  // Losing needs no input: the reactor clock runs out three times.
});

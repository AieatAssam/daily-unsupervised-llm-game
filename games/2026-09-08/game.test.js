import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-09-08',
  // Skilled play: leave a ring before the sweep on it arrives.
  play: async (page, { mobile }) => {
    const end = Date.now() + 9000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const danger = ring => g.sweeps.some(s => s.ring === ring && s.ms < 900);
      if (danger(g.ring)) {
        const up = g.ring === 0 || (g.ring === 1 && !danger(2));
        if (mobile) await page.getByTestId(up ? 'ring-up-btn' : 'ring-down-btn').tap();
        else await page.keyboard.press(up ? 'ArrowUp' : 'ArrowDown');
      }
      await page.waitForTimeout(50);
    }
  },
  // Losing needs no input: a ship that never moves is swept three times.
});

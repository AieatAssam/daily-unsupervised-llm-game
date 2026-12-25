import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-08-11',
  // Skilled play: take the nearest gem's lane unless a spike is close in it.
  play: async (page, { mobile }) => {
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const danger = lane => g.spikes.some(s => s.lane === lane && s.dy > -40 && s.dy < 130);
      const gem = g.gems.filter(o => o.dy > 0).sort((a, b) => a.dy - b.dy)[0];
      let goal = gem && !danger(gem.lane) ? gem.lane : g.lane;
      if (danger(goal)) goal = [0, 1, 2].find(l => !danger(l)) ?? goal;
      if (goal !== g.lane) {
        const left = goal < g.lane;
        if (mobile) await page.getByTestId(left ? 'left-btn' : 'right-btn').tap();
        else await page.keyboard.press(left ? 'ArrowLeft' : 'ArrowRight');
      }
      await page.waitForTimeout(40);
    }
  },
  // Losing needs no input: standing still runs into three spikes.
});

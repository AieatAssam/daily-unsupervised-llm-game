import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-10-05',
  // Skilled play: jump the low hurdles and slide under the high ones.
  play: async (page, { mobile }) => {
    const end = Date.now() + 9000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const next = g.ahead.find(o => o.lane === g.lane && o.type !== 'orb' && o.ms > 0 && o.ms < 300);
      if (next) {
        const [button, key] = next.type === 'low' ? ['jump-btn', 'ArrowUp'] : ['duck-btn', 'ArrowDown'];
        if (mobile) await page.getByTestId(button).tap();
        else await page.keyboard.press(key);
        await page.waitForTimeout(250);
      }
      await page.waitForTimeout(20);
    }
  },
  // Losing needs no input: standing still runs into three hurdles.
});

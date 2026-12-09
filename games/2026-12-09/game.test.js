import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-12-09',
  // Skilled play: always type the nearest gate that is not yet typed, so each
  // gate's lane is set before it arrives. Keyboard on desktop, letter pad on a phone.
  play: async (page, { mobile }) => {
    const until = Date.now() + 13000;
    while (Date.now() < until) {
      const s = await page.evaluate(() => window.__game);
      if (s.phase !== 'playing') break;
      const open = s.gates.filter(g => !g.done);
      if (!open.length) { await page.waitForTimeout(60); continue; }
      const target = open.reduce((a, b) => (b.y > a.y ? b : a));
      const ch = target.word[target.progress].toLowerCase();
      if (mobile) await page.locator(`[data-testid="key-${ch.toUpperCase()}"]`).tap();
      else await page.keyboard.press(ch);
      await page.waitForTimeout(40);
    }
  },
  // Losing needs no input: unsteered gates crash the car within a few rows.
});

import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-08-31',
  // Skilled play: parry each bolt as it crosses the ring.
  play: async (page, { mobile }) => {
    const end = Date.now() + 10000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      const bolt = g.bolts.find(b => b.progress > 0.72 && b.progress < 0.95);
      if (bolt && mobile) await page.locator(`[data-dir="${bolt.dir}"]`).tap();
      else if (bolt) await page.keyboard.press(`Arrow${bolt.dir[0].toUpperCase()}${bolt.dir.slice(1)}`);
      await page.waitForTimeout(20);
    }
  },
  // Losing needs no input: unparried bolts take all three lives.
});

import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-03-07',
  // Skilled play: watch the flashing sequence, record it, then repeat it.
  play: async (page, { mobile }) => {
    const end = Date.now() + 15000;
    let seq = [], last = -1;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase !== 'playing') break;
      if (g.step === 'showing') {
        if (g.lit >= 0 && last < 0) seq.push(g.lit);
        last = g.lit;
        await page.waitForTimeout(15);
      } else if (g.step === 'input') {
        for (const i of seq) {
          const { x, y } = g.tiles[i];
          if (mobile) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y);
          await page.waitForTimeout(60);
        }
        seq = []; last = -1;
        await page.waitForTimeout(100);
      } else {
        seq = []; last = -1; // success/fail: a fresh sequence follows
        await page.waitForTimeout(50);
      }
    }
  },
  // Losing: tap wrong tiles in the input phase until lives run out.
  lose: async page => {
    const end = Date.now() + 60000;
    while (Date.now() < end) {
      const g = await page.evaluate(() => window.__game);
      if (g.phase === 'over') return;
      if (g.step === 'input') {
        // the sequence is random, so guessing one tile fails soon enough
        const { x, y } = g.tiles[Math.floor(Math.random() * 9)];
        await page.mouse.click(x, y);
      }
      await page.waitForTimeout(200);
    }
  },
});

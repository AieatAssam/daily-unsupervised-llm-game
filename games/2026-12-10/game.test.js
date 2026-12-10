import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-12-10',
  // Skilled play: read each gap from window.__game, then draw one near-straight
  // ink line from its left ledge to its right ledge before the runner arrives.
  play: async (page) => {
    const t0 = Date.now();
    while (Date.now() - t0 < 14000) {
      const s = await page.evaluate(() => window.__game);
      if (s.phase !== 'playing') break;
      const gap = (s.gaps || []).find(g =>
        !g.bridged && g.x0 > s.walker.x + 40 && g.x1 < s.view.right - 8);
      if (!gap || s.ink < Math.hypot(gap.x1 - gap.x0, gap.yR - gap.yL) / s.view.scale + 4) {
        await page.waitForTimeout(40);
        continue;
      }
      const x0 = gap.x0 - 6, x1 = gap.x1 - 6;
      await page.mouse.move(x0, gap.yL);
      await page.mouse.down();
      for (let i = 1; i <= 12; i++) {
        await page.mouse.move(x0 + (x1 - x0) * i / 12, gap.yL + (gap.yR - gap.yL) * i / 12);
      }
      await page.mouse.up();
      await page.waitForTimeout(60);
    }
  },
  // Losing needs no input: unbridged gaps swallow the runner three times.
});

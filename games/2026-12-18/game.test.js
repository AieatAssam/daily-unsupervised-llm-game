import { defineGameSuite } from '../../scripts/game-suite.js';

const wrap = a => ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;

defineGameSuite({
  id: '2026-12-18',
  // Skilled play: bank cargo whenever a boat nears the shutter, otherwise
  // hold the aim on the most urgent boat and release when the gap sweeps over it.
  play: async (page, { mobile }) => {
    const snap = () => page.evaluate(() => {
      const g = window.__game;
      if (!g || g.phase !== 'playing') return null;
      return { lamp: g.lamp, scale: g.scale, gap: g.gap, boats: g.boats, pot: g.pot };
    });
    const bank = async () => {
      const btn = page.locator('[data-testid="bank-btn"]');
      if (mobile) await btn.tap(); else await btn.click();
    };

    const deadline = Date.now() + 16000;
    while (Date.now() < deadline) {
      const st = await snap();
      if (!st) break;

      if (st.pot > 0 && (st.pot >= 60 || st.boats.some(b => b.urgent))) {
        await bank();
        continue;
      }
      if (!st.boats.length) { await page.waitForTimeout(100); continue; }

      const target = st.boats.reduce((a, b) => (b.dist < a.dist ? b : a));
      const point = angle => ({
        x: st.lamp.x + Math.cos(angle) * 120 * st.scale,
        y: st.lamp.y + Math.sin(angle) * 120 * st.scale,
      });
      const p = point(target.angle);
      await page.mouse.move(p.x, p.y, { steps: mobile ? 4 : 2 });
      await page.mouse.down();

      // Wait for the gap to sweep over the target, then release.
      const until = Date.now() + 5000;
      while (Date.now() < until) {
        const s = await page.evaluate(() => {
          const g = window.__game;
          return g.phase === 'playing'
            ? { gap: g.gap, angles: g.boats.map(b => b.angle) }
            : null;
        });
        if (!s) break;
        const alive = s.angles.some(a => Math.abs(wrap(a - target.angle)) < 0.02);
        if (!alive) break;
        if (Math.abs(wrap(target.angle - s.gap.center)) <= s.gap.width * 0.4) break;
        await page.waitForTimeout(8);
      }
      await page.mouse.up();
    }
  },
  // Losing needs no input: an idle player lets boats wreck on the shutter.
});

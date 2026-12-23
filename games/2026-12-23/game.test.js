import { defineGameSuite } from '../../scripts/game-suite.js';

// Bot: drag a tray atom matching the target onto the core, release when the
// approach ring meets the core (beat offset ~ 0). Mismatched atoms are vented.
// If the target changes mid-drag, the bot lets go back in the tray (free).
defineGameSuite({
  id: '2026-12-23',
  play: async (page, { mobile }) => {
    const deadline = Date.now() + 14000;
    const state = () => page.evaluate(() => window.__game);
    while (Date.now() < deadline) {
      const s = await state();
      if (!s || s.phase !== 'playing') break;
      const match = s.atoms.find(a => a.color === s.target && !a.dragging);
      if (match) {
        await page.mouse.move(match.x, match.y);
        await page.mouse.down();
        await page.mouse.move(s.reactor.x, s.reactor.y, { steps: 6 });
        let aborted = false;
        for (;;) {
          const w = await page.evaluate(() => ({ off: window.__game.beat.offset, target: window.__game.target, phase: window.__game.phase }));
          if (w.phase !== 'playing') break;
          if (w.target !== match.color) { aborted = true; break; }
          if (Math.abs(w.off) <= 0.05) break;
        }
        if (aborted) await page.mouse.move(match.x, match.y, { steps: 4 });
        await page.mouse.up();
        await page.waitForTimeout(40);
      } else if (s.atoms.length) {
        const a = s.atoms[0];
        await page.mouse.move(a.x, a.y);
        await page.mouse.down();
        await page.mouse.move(s.vent.x, s.vent.y, { steps: 8 });
        await page.mouse.up();
        await page.waitForTimeout(60);
      } else {
        await page.waitForTimeout(80);
      }
    }
  },
  // Losing needs no input: tray atoms decay and the core loses lives.
});

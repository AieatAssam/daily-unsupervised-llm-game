import { defineGameSuite } from '../../scripts/game-suite.js';

// Bot: each chord has exactly one pink (odd) note. Slide the catcher (pointer x)
// under the pink note nearest the catch line, keeping the pointer low so the
// catcher stays narrow and never sweeps up a cyan neighbour.
defineGameSuite({
  id: '2026-12-16',
  // Play well for ~14s: track the pink note that is closest to the catch line.
  play: async (page) => {
    const state = () => page.evaluate(() => {
      const g = window.__game;
      return { phase: g.phase, catchY: g.catchY, notes: g.notes };
    });
    const s0 = await state();
    const home = { x: 200, y: s0.catchY - 2 };
    await page.mouse.move(home.x, home.y);
    await page.mouse.down();

    const until = Date.now() + 14000;
    while (Date.now() < until) {
      const s = await state();
      if (s.phase !== 'playing') break;
      const target = s.notes
        .filter(n => n.odd)
        .sort((a, b) => b.y - a.y)[0];
      if (target) {
        await page.mouse.move(target.x, s.catchY - 2);
      }
      await page.waitForTimeout(40);
    }
    await page.mouse.up();
  },
  // Idle play loses on its own: unattended chords drop off-key notes that
  // escape the catcher, so no lose() is needed.
});

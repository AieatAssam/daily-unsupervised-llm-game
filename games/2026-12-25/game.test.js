import { defineGameSuite } from '../../scripts/game-suite.js';

defineGameSuite({
  id: '2026-12-25',
  // Skilled play: press when a gap comes into HOLD range, keep holding while the
  // note grows, and release once it reaches the far edge (the gold bracket).
  play: async (page, { mobile }) => {
    const deadline = Date.now() + 14000;
    let holding = false;
    while (Date.now() < deadline) {
      const s = await page.evaluate(() => window.__game);
      if (!s || s.phase !== 'playing') break;
      if (!holding) {
        const next = s.gaps.find(g => g.state === 'open' && g.E > s.px && g.E - s.px < 300);
        if (next) {
          await page.mouse.down();
          holding = true;
        }
      } else {
        const building = s.gaps.find(g => g.state === 'building');
        if (!building || building.tip >= building.F - 2) {
          await page.mouse.up();
          holding = false;
        }
      }
      await page.waitForTimeout(6);
    }
    if (holding) await page.mouse.up();
  },
  // Losing needs no input: an idle player walks off the first open gap.
});

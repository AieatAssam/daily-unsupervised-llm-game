import { defineGameSuite } from '../../scripts/game-suite.js';

// Reads the live state the game publishes on window.__game (page coordinates).
const read = page => page.evaluate(() => window.__game);

defineGameSuite({
  id: '2026-12-19',
  // Skilled play: drag the cloud over the thirstiest crop, hold to rain on it,
  // release before Water floods, and ground Static before it bolts.
  play: async (page, { mobile }) => {
    const until = Date.now() + 12000;
    let down = false;
    let locked = -1; // commit to one crop until it is green: no flip-flopping between two
    try {
      while (Date.now() < until) {
        const g = await read(page);
        if (!g || g.phase !== 'playing') break;
        if (locked < 0 || g.plots[locked].dry <= 0) {
          locked = g.plots.reduce((best, p, i) => (p.dry > g.plots[best].dry ? i : best), 0);
        }
        const target = g.plots[locked];
        const aligned = Math.abs(target.cx - g.cloud.x) < 12;
        // hysteresis: start raining below 60 Water, keep raining up to 88
        const waterOk = g.meters.water < (down ? 88 : 60);
        let want;
        if (!aligned) want = true; // travel while raining: the only way to move on a touch screen
        else want = (target.dry > 0 && waterOk) || g.meters.statik > 85;
        if (g.meters.water >= 92) want = false;

        if (want && !down) {
          await page.mouse.move(g.cloud.x, g.cloud.y);
          await page.mouse.down();
          down = true;
        } else if (!want && down) {
          await page.mouse.up();
          down = false;
        }
        if (down || !mobile) await page.mouse.move(target.cx, g.cloud.y, { steps: 3 });
        await page.waitForTimeout(40);
      }
    } finally {
      if (down) await page.mouse.up();
    }
  },
  // Losing needs no input: Static builds and bolts, and crops wither.
});

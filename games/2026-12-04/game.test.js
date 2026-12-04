import { defineGameSuite } from '../../scripts/game-suite.js';

// Bin floor points (page-logical coords): the chute points from its hinge at
// (180, 360) toward the bin for each colour: 0 = cyan (left), 1 = gold, 2 = pink.
const BIN_X = [60, 180, 300];
const FLOOR_Y = 600;

defineGameSuite({
  id: '2026-12-04',
  // Skilled play: aim the chute at the bin for the parcel closest to the chute.
  play: async (page, { mobile }) => {
    const box = await page.locator('canvas').boundingBox();
    const toPage = (lx, ly) => ({ x: box.x + (lx / 360) * box.width, y: box.y + (ly / 640) * box.height });
    const deadline = Date.now() + 13000;
    let held = false;
    while (Date.now() < deadline) {
      const s = await page.evaluate(() => ({ phase: window.__game.phase, parcels: window.__game.parcels }));
      if (s.phase !== 'playing') break;
      const incoming = s.parcels.filter(p => !p.onRamp && p.y <= 360);
      const pool = incoming.length ? incoming : s.parcels;
      if (!pool.length) { await page.waitForTimeout(80); continue; }
      const target = pool.reduce((a, b) => (b.y > a.y ? b : a));
      const pt = toPage(BIN_X[target.color], FLOOR_Y);
      if (mobile && !held) {
        await page.mouse.move(pt.x, pt.y);
        await page.mouse.down();
        held = true;
      } else {
        await page.mouse.move(pt.x, pt.y);
      }
      await page.waitForTimeout(60);
    }
    if (held) await page.mouse.up();
  },
  // Losing needs no input: an idle chute misfiles parcels until the lives run out.
});

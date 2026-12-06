import { defineGameSuite } from '../../scripts/game-suite.js';

// Best drag for a drop that falls through the flask rim as the flask sways.
// Physics and sway are read from window.__game, so this is a plain solver.
function solveShot(s) {
  const P = s.physics;
  const lat = 0.06; // time between reading state and releasing the mouse
  let best = null;
  for (let dy = 110; dy <= P.maxPull; dy++) {
    for (let dx = -110; dx <= 110; dx++) {
      if (dx * dx + dy * dy > P.maxPull * P.maxPull) continue;
      const vy = -dy * P.KY, vx = -dx * P.KX;
      const disc = vy * vy - 2 * P.G * (P.ay - P.mouthY);
      if (disc < 0) continue;
      const t = (-vy + Math.sqrt(disc)) / P.G;      // descent through the rim
      const x = P.ax + vx * t;
      const cx = s.sway.base + s.sway.amp * Math.sin(2 * Math.PI * (s.sway.time + lat + t) / s.sway.period);
      const err = Math.abs(x - cx);
      if (!best || err < best.err) best = { dx, dy, err };
    }
  }
  return best;
}

// Cheapest reagent sequence whose mean colour is nearest the target.
function recipeSeq(target, size, reagents) {
  let best = null;
  for (let c = 0; c <= size; c++) {
    for (let m = 0; m <= size - c; m++) {
      const counts = [c, m, size - c - m];
      const mix = [0, 1, 2].map(ch => counts.reduce((s, k, i) => s + k * reagents[i][ch], 0) / size);
      const err = Math.hypot(...mix.map((v, i) => v - target[i]));
      if (!best || err < best.err) best = { counts, err };
    }
  }
  return best.counts.flatMap((k, i) => Array(k).fill(i));
}

defineGameSuite({
  id: '2026-12-06',
  // Skilled play: fill the first batches to their target colour. Drags use
  // page.mouse (pointer events), colour swaps use taps on the stage.
  play: async (page, { mobile }) => {
    const stage = page.locator('[data-testid="stage"]');
    const snap = () => page.evaluate(() => window.__game);
    const at = async (lx, ly) => {
      const b = await stage.boundingBox();
      return { x: b.x + (lx * b.width) / 375, y: b.y + (ly * b.height) / 667 };
    };
    const deadline = Date.now() + 40000;
    let seq = null, seqBatch = -1;
    while (Date.now() < deadline) {
      const s = await snap();
      if (s.phase !== 'playing' || s.batch >= 3) break;
      if (!s.ready) { await page.waitForTimeout(30); continue; }
      if (s.batch !== seqBatch) { seq = recipeSeq(s.target, s.size, s.reagents); seqBatch = s.batch; }
      const want = seq[s.n];
      // Swap the reagent by tapping the stage until the next colour matches.
      for (let i = 0; i < 4 && (await snap()).reagent !== want; i++) {
        const pad = await at(60, 600);
        if (mobile) await stage.tap({ position: { x: pad.x - (await stage.boundingBox()).x, y: pad.y - (await stage.boundingBox()).y } });
        else await page.mouse.click(pad.x, pad.y);
        await page.waitForTimeout(60);
      }
      const shot = await page.evaluate(solveShot, await snap());
      if (!shot || shot.err > 14) { await page.waitForTimeout(25); continue; }
      const from = await at(187, 600);
      const to = await at(187 + shot.dx, 500 + shot.dy);
      await page.mouse.move(from.x, from.y);
      await page.mouse.down();
      await page.mouse.move(to.x, to.y, { steps: 2 });
      await page.mouse.up();
      await page.waitForTimeout(120);
      for (let i = 0; i < 120; i++) {           // wait for the drop to resolve
        const r = await snap();
        if (r.phase !== 'playing' || r.ready) break;
        await page.waitForTimeout(25);
      }
    }
  },
  // Losing needs no input: an idle player's batch evaporates three times.
});

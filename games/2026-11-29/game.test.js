import { defineGameSuite } from '../../scripts/game-suite.js';

const readState = page => page.evaluate(() => {
  const g = window.__game || {};
  return { phase: g.phase, head: g.head, orbs: g.orbs || [], shards: g.shards || [], crystal: g.crystal || [] };
});

// Greedy steering: each tick pick the heading that gets closest to the nearest
// gold while keeping off crystal and out of falling shards' path.
function chooseMove(s) {
  const head = s.head;
  let target = null, best = Infinity;
  for (const o of s.orbs) {
    const d = Math.hypot(o.x - head.x, o.y - head.y);
    if (d < best) { best = d; target = o; }
  }
  if (!target) target = { x: head.x, y: head.y - 120 };
  const L = 46;
  let pick = null, pickCost = Infinity;
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2;
    const p = { x: head.x + Math.cos(a) * L, y: head.y + Math.sin(a) * L };
    if (p.x < 12 || p.y < 12 || p.x > s.bounds.right - 12 || p.y > s.bounds.bottom - 12) continue;
    let cost = Math.hypot(p.x - target.x, p.y - target.y);
    for (const f of [0.35, 0.7, 1]) {
      const q = { x: head.x + (p.x - head.x) * f, y: head.y + (p.y - head.y) * f };
      for (const c of s.crystal) {
        if (Math.hypot(c.x - q.x, c.y - q.y) < 22) { cost += 5000; break; }
      }
      for (const sh of s.shards) {
        const d = Math.hypot(sh.x - q.x, sh.y - q.y);
        if (d < 40) cost += (40 - d) * 25;
      }
    }
    if (cost < pickCost) { pickCost = cost; pick = p; }
  }
  return pick || head;
}

defineGameSuite({
  id: '2026-11-29',
  // Skilled play: steer the thread toward gold, never onto hardened crystal.
  play: async (page, { mobile }) => {
    const s0 = await readState(page);
    const bounds = await page.evaluate(() => {
      const r = document.querySelector('.stage').getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    });
    const head = s0.head;
    await page.mouse.move(head.x, head.y);
    await page.mouse.down();
    const end = Date.now() + 14000;
    while (Date.now() < end) {
      const s = await readState(page);
      if (s.phase !== 'playing' || !s.head) break;
      s.bounds = bounds;
      const p = chooseMove(s);
      await page.mouse.move(p.x, p.y);
      await page.waitForTimeout(40);
    }
    await page.mouse.up();
  },
  // Losing needs no input: a stationary head is hit by shards and crystal ends it.
});

import { defineGameSuite } from '../../scripts/game-suite.js';

// Bot geometry: the same pick physics as index.html, expressed in page px
// from window.__game. The pick bounces off the walls and pillars (max 2),
// stops on the first guard or tumbler it touches.
function traceNode(s, ux, uy) {
  const rp = s.radius.pick;
  const lo = s.bounds.left + rp, hi = s.bounds.right - rp, top = s.bounds.top + rp;
  const maxTravel = 1500 * s.scale, step = 1.5 * s.scale;
  let x = s.thief.x, y = s.thief.y - 14 * s.scale, vx = ux, vy = uy, travel = 0, bounces = 0;
  while (travel < maxTravel) {
    const px = x, py = y;
    x += vx * step; y += vy * step; travel += step;
    if (y > s.bounds.bottom + 20) return { end: 'miss' };
    if (x < lo || x > hi || y < top) {
      if (bounces >= 2) return { end: 'miss' };
      bounces++;
      if (x < lo) { x = 2 * lo - x; vx = Math.abs(vx); }
      else if (x > hi) { x = 2 * hi - x; vx = -Math.abs(vx); }
      if (y < top) { y = 2 * top - y; vy = Math.abs(vy); }
    }
    for (const p of s.pillars) {
      const L = p.x - rp, R = p.x + p.w + rp, T = p.y - rp, B = p.y + p.h + rp;
      if (x > L && x < R && y > T && y < B) {
        if (bounces >= 2) return { end: 'miss' };
        bounces++;
        if (px <= L) { x = 2 * L - x; vx = -Math.abs(vx); }
        else if (px >= R) { x = 2 * R - x; vx = Math.abs(vx); }
        else if (py <= T) { y = 2 * T - y; vy = -Math.abs(vy); }
        else { y = 2 * B - y; vy = Math.abs(vy); }
        break;
      }
    }
    for (const g of s.guards) {
      if (Math.hypot(x - g.x, y - g.y) < s.radius.guard + rp) return { end: 'guard' };
    }
    for (const t of s.tumblers) {
      if (Math.hypot(x - t.x, y - t.y) < s.radius.tumbler + rp) return { end: 'tumbler', t, bounces };
    }
  }
  return { end: 'miss' };
}

// Try many upward angles; prefer a hit on the next letter with fewest bounces,
// otherwise a shot that cannot cost a life.
function chooseShot(s) {
  let best = null, safe = null;
  for (let i = 0; i <= 160; i++) {
    const a = (-10 - 160 * (i / 160)) * Math.PI / 180;
    const ux = Math.cos(a), uy = Math.sin(a);
    const r = traceNode(s, ux, uy);
    if (r.end === 'tumbler' && r.t.next) {
      if (!best || r.bounces < best.bounces) best = { ux, uy, bounces: r.bounces };
    } else if (r.end !== 'tumbler') {
      safe = safe || { ux, uy };
    }
  }
  return best || safe || { ux: 0, uy: -1 };
}

defineGameSuite({
  id: '2026-12-29',
  // Skilled play: each throw is planned from the live board. Shots that hit
  // the next letter are preferred, banked off walls and pillars when a direct
  // line is blocked. Runs ~14s, then stops; the alarm ends the run on its own.
  play: async (page, { mobile }) => {
    const t0 = Date.now();
    while (Date.now() - t0 < 14000) {
      const s = await page.evaluate(() => window.__game);
      if (!s || s.phase !== 'playing') break;
      if (!s.ready) {
        await page.waitForFunction(() => window.__game && (window.__game.ready || window.__game.phase !== 'playing'), null, { timeout: 6000 }).catch(() => {});
        continue;
      }
      const { ux, uy } = chooseShot(s);
      const sx = s.thief.x, sy = s.thief.y;
      const reach = 120; // screen px; well past the 28-logical-px minimum drag
      // Mouse drags fire pointer events on touch too, so the same code path serves both.
      await page.mouse.move(sx, sy);
      await page.mouse.down();
      await page.mouse.move(sx + ux * reach, sy + uy * reach, { steps: 4 });
      await page.mouse.up();
      await page.waitForFunction(() => window.__game && window.__game.pickInFlight, null, { timeout: 400 }).catch(() => {});
      await page.waitForFunction(() => window.__game && (window.__game.ready || window.__game.phase !== 'playing'), null, { timeout: 6000 }).catch(() => {});
    }
  },
  // No lose(): an idle player's alarm climbs to full in about 20 seconds.
});

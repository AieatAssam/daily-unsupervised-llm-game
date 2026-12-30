import { defineGameSuite } from '../../scripts/game-suite.js';

const TAU = Math.PI * 2;
const wrap = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
const inPillar = (x, y, pillars, pad) =>
  pillars.some(p => x > p.x - pad && x < p.x + p.w + pad && y > p.y - pad && y < p.y + p.h + pad);

// Mirrors the game's dash rule: slide until wall, pillar or the vault door.
function trace(from, dx, dy, s) {
  const path = [{ x: from.x, y: from.y }];
  let x = from.x, y = from.y;
  for (let i = 0; i < 115; i++) {
    const nx = x + dx * 2, ny = y + dy * 2;
    if (Math.hypot(nx - s.door.x, ny - s.door.y) < s.door.r) return { path: [...path, { x: nx, y: ny }], cleared: true };
    if (nx < 23 || nx > 337 || ny < 23 || ny > 577 || inPillar(nx, ny, s.pillars, 9)) break;
    x = nx; y = ny;
    path.push({ x, y });
  }
  return { path, cleared: false };
}

// Mirrors the game's lens cone test, with a safety margin.
function inCone(c, x, y, s, margin) {
  if (Math.hypot(x - c.x, y - c.y) > c.range) return false;
  if (Math.abs(wrap(Math.atan2(y - c.y, x - c.x) - c.angle)) > c.halfW + margin) return false;
  for (let i = 1; i < 40; i++) {
    const t = i / 40;
    if (inPillar(c.x + (x - c.x) * t, c.y + (y - c.y) * t, s.pillars, 0)) return false;
  }
  return true;
}

// Scores 24 swipe directions: coins gained, lens danger, no repeats, progress.
function pickDash(s, hist) {
  let best = null;
  for (let k = 0; k < 24; k++) {
    const a = (k * TAU) / 24;
    const dx = Math.cos(a), dy = Math.sin(a);
    const { path, cleared } = trace(s.thief, dx, dy, s);
    const taken = new Set();
    for (const p of path) {
      s.coins.forEach((c, i) => { if (!taken.has(i) && Math.hypot(p.x - c.x, p.y - c.y) < 20) taken.add(i); });
    }
    let score = taken.size * 100 + Math.random() * 10;
    if (cleared) score += 500;
    for (let i = 0; i < path.length; i += 3) {
      for (const c of s.cams) if (inCone(c, path[i].x, path[i].y, s, 0.12)) score -= 220;
    }
    for (const h of hist.slice(-3)) {
      if (Math.abs(wrap(a - h)) < 0.6) score -= 120;
    }
    if (taken.size === 0 && s.coins.length) {
      const end = path[path.length - 1];
      const near = Math.min(...s.coins.map(c => Math.hypot(end.x - c.x, end.y - c.y)));
      score -= 0.25 * near;
    }
    if (!best || score > best.score) best = { score, dx, dy, a };
  }
  return best;
}

defineGameSuite({
  id: '2026-12-30',
  // Skilled play: read the lenses and the loot, swipe through gaps, vary the route.
  play: async (page) => {
    const deadline = Date.now() + 13000;
    const hist = [];
    while (Date.now() < deadline) {
      const s = await page.evaluate(() => window.__game);
      if (!s || s.phase !== 'playing') break;
      if (!s.canDash) { await page.waitForTimeout(60); continue; }
      const pick = pickDash(s, hist);
      const sx = s.board.left + s.thief.x * s.board.scale;
      const sy = s.board.top + s.thief.y * s.board.scale;
      await page.mouse.move(sx, sy);
      await page.mouse.down();
      await page.mouse.move(sx + pick.dx * 90, sy + pick.dy * 90, { steps: 4 });
      await page.mouse.up();
      hist.push(pick.a);
      await page.waitForTimeout(260);
    }
  },
  // Losing needs no input: idle thieves are spotted by the lenses.
});

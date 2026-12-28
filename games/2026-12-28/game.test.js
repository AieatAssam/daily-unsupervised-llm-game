import { defineGameSuite } from '../../scripts/game-suite.js';

const W = 480, H = 720, CELL = 12;
const TAU = Math.PI * 2;
const NEI = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

// Grid search for a getaway line that never enters a beam. Uses the game's
// published beam rule (angle = c + amp*sin(omega*t), half-width, range) with a
// little extra margin, and assumes the thief moves at the published speed from
// the moment the line is released. Coins are a cost discount, so the route picks them up.
function planRoute(st) {
  const { start, exit, guards, speed, budget, coins } = st;
  const cols = Math.ceil(W / CELL) + 1, rows = Math.ceil(H / CELL) + 1, N = cols * rows;
  const idx = (c, r) => r * cols + c;
  const dist = new Float64Array(N).fill(Infinity);
  const cost = new Float64Array(N).fill(Infinity);
  const prev = new Int32Array(N).fill(-1);
  const done = new Uint8Array(N);
  const s = idx(Math.round(start.x / CELL), Math.round(start.y / CELL));
  dist[s] = 0;
  cost[s] = 0;

  const coinNear = (x, y) => coins.some(c => !c.taken && Math.hypot(c.x - x, c.y - y) < 20);
  const safe = (x, y, t) => guards.every(g => {
    if (Math.hypot(x - g.x, y - g.y) > g.range + 4) return true;
    let d = (g.c + g.amp * Math.sin(g.omega * t) - Math.atan2(y - g.y, x - g.x)) % TAU;
    if (d > Math.PI) d -= TAU;
    if (d < -Math.PI) d += TAU;
    return Math.abs(d) > g.half + 0.08;
  });

  let goal = -1;
  for (;;) {
    let u = -1, best = Infinity;
    for (let i = 0; i < N; i++) if (!done[i] && cost[i] < best) { best = cost[i]; u = i; }
    if (u < 0) break;
    done[u] = 1;
    const c = u % cols, r = (u - c) / cols;
    if (Math.hypot(c * CELL - exit.x, r * CELL - exit.y) < 14) { goal = u; break; }
    for (const [dc, dr] of NEI) {
      const nc = c + dc, nr = r + dr;
      if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
      const v = idx(nc, nr);
      if (done[v]) continue;
      const nd = dist[u] + Math.hypot(dc * CELL, dr * CELL);
      if (nd > budget) continue;
      const x = nc * CELL, y = nr * CELL;
      if (!safe(x, y, nd / speed)) continue;
      const nCost = cost[u] + (nd - dist[u]) * (coinNear(x, y) ? 0.6 : 1);
      if (nCost < cost[v]) { cost[v] = nCost; dist[v] = nd; prev[v] = u; }
    }
  }
  if (goal < 0) return null;

  const cells = [];
  for (let u = goal; u >= 0; u = prev[u]) cells.push(u);
  cells.reverse();
  const pts = [{ x: start.x, y: start.y }];
  for (const u of cells) {
    const c = u % cols, r = (u - c) / cols;
    pts.push({ x: c * CELL, y: r * CELL });
  }
  pts.push({ x: exit.x, y: exit.y });
  return pts;
}

defineGameSuite({
  id: '2026-12-28',
  // Skilled play: plan a beam-safe getaway line each vault and release it.
  // Uses only the mouse (pointer drags), so it works for the mobile pass too.
  play: async (page) => {
    const deadline = Date.now() + 12000;
    let lastRound = 0;
    let lastTry = 0;
    while (Date.now() < deadline) {
      const st = await page.evaluate(() => {
        const g = window.__game;
        const canvas = document.querySelector('[data-testid="game-canvas"]');
        if (!g || !canvas) return null;
        const r = canvas.getBoundingClientRect();
        return { ...g, rect: { left: r.left, top: r.top, width: r.width, height: r.height } };
      });
      if (!st || st.phase === 'over') break;
      if (st.sub === 'plan' && (st.round !== lastRound || Date.now() - lastTry > 2500)) {
        lastRound = st.round;
        lastTry = Date.now();
        const pts = planRoute(st);
        if (pts) {
          const px = p => st.rect.left + (p.x * st.rect.width) / W;
          const py = p => st.rect.top + (p.y * st.rect.height) / H;
          await page.mouse.move(px(pts[0]), py(pts[0]));
          await page.mouse.down();
          for (const p of pts.slice(1)) await page.mouse.move(px(p), py(p));
          await page.mouse.up();
        }
      }
      await page.waitForTimeout(100);
    }
  },
  // Losing needs no input: an idle player never draws a line, and the alarm trips at 15s.
});
